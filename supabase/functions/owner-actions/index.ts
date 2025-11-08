import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);

    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    // Verify user is owner
    const { data: userData, error: roleError } = await supabaseClient
      .from('users')
      .select('role, is_suspended')
      .eq('id', user.id)
      .single();

    if (roleError || !userData || userData.role !== 'owner' || userData.is_suspended) {
      return new Response(JSON.stringify({ error: 'Access denied' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { action, ...payload } = await req.json();

    console.log('Owner action:', action, 'by user:', user.id);

    switch (action) {
      case 'approve_photo': {
        const { id, profile_id } = payload;
        
        // Get photo URL
        const { data: photoData } = await supabaseClient
          .from('photo_moderation_queue')
          .select('image_url')
          .eq('id', id)
          .single();

        if (!photoData) throw new Error('Photo not found');

        // Add photo to profile
        const { data: profile } = await supabaseClient
          .from('profiles')
          .select('photos')
          .eq('id', profile_id)
          .single();

        const updatedPhotos = [...(profile?.photos || []), photoData.image_url];

        await supabaseClient
          .from('profiles')
          .update({ photos: updatedPhotos })
          .eq('id', profile_id);

        // Update queue status
        await supabaseClient
          .from('photo_moderation_queue')
          .update({ status: 'approved', reviewed_by: user.id, reviewed_at: new Date().toISOString() })
          .eq('id', id);

        // Log action
        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'photo.approve',
            entity: 'photo_moderation_queue',
            entity_id: id,
            diff_json: { photo_url: photoData.image_url }
          });

        break;
      }

      case 'reject_photo': {
        const { id, reason } = payload;
        
        await supabaseClient
          .from('photo_moderation_queue')
          .update({ status: 'rejected', reason, reviewed_by: user.id, reviewed_at: new Date().toISOString() })
          .eq('id', id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'photo.reject',
            entity: 'photo_moderation_queue',
            entity_id: id,
            diff_json: { reason }
          });

        break;
      }

      case 'approve_profile_change': {
        const { id } = payload;
        
        const { data: changeRequest } = await supabaseClient
          .from('profile_change_requests')
          .select('profile_id, change_json')
          .eq('id', id)
          .single();

        if (!changeRequest) throw new Error('Change request not found');

        // Apply changes to profile
        await supabaseClient
          .from('profiles')
          .update(changeRequest.change_json)
          .eq('id', changeRequest.profile_id);

        // Update request status
        await supabaseClient
          .from('profile_change_requests')
          .update({ status: 'approved', reviewed_by: user.id, reviewed_at: new Date().toISOString() })
          .eq('id', id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'profile_change.approve',
            entity: 'profile_change_requests',
            entity_id: id,
            diff_json: changeRequest.change_json
          });

        break;
      }

      case 'reject_profile_change': {
        const { id, reason } = payload;
        
        await supabaseClient
          .from('profile_change_requests')
          .update({ status: 'rejected', reason, reviewed_by: user.id, reviewed_at: new Date().toISOString() })
          .eq('id', id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'profile_change.reject',
            entity: 'profile_change_requests',
            entity_id: id,
            diff_json: { reason }
          });

        break;
      }

      case 'approve_admin': {
        const { user_id } = payload;
        
        await supabaseClient
          .from('users')
          .update({ role: 'admin' })
          .eq('id', user_id);

        await supabaseClient
          .from('admin_employees')
          .update({ is_enabled: true, kyc_status: 'approved' })
          .eq('user_id', user_id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'admin.approve',
            entity: 'admin_employees',
            entity_id: user_id,
            diff_json: { role: 'admin', is_enabled: true }
          });

        break;
      }

      case 'suspend_user': {
        const { user_id, reason } = payload;
        
        await supabaseClient
          .from('users')
          .update({ is_suspended: true })
          .eq('id', user_id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'user.suspend',
            entity: 'users',
            entity_id: user_id,
            diff_json: { is_suspended: true, reason }
          });

        break;
      }

      case 'unsuspend_user': {
        const { user_id } = payload;
        
        await supabaseClient
          .from('users')
          .update({ is_suspended: false })
          .eq('id', user_id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'user.unsuspend',
            entity: 'users',
            entity_id: user_id,
            diff_json: { is_suspended: false }
          });

        break;
      }

      case 'approve_deletion': {
        const { id } = payload;
        
        const { data: deletion } = await supabaseClient
          .from('deletion_requests')
          .select('entity_type, entity_id')
          .eq('id', id)
          .single();

        if (!deletion) throw new Error('Deletion request not found');

        // Handle deletion based on entity type
        if (deletion.entity_type === 'profile') {
          await supabaseClient
            .from('profiles')
            .delete()
            .eq('id', deletion.entity_id);
        } else if (deletion.entity_type === 'user') {
          await supabaseClient
            .from('users')
            .delete()
            .eq('id', deletion.entity_id);
        }

        await supabaseClient
          .from('deletion_requests')
          .update({ status: 'approved', reviewed_by: user.id, reviewed_at: new Date().toISOString() })
          .eq('id', id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'deletion.approve',
            entity: 'deletion_requests',
            entity_id: id,
            diff_json: { entity_type: deletion.entity_type, entity_id: deletion.entity_id }
          });

        break;
      }

      case 'reject_deletion': {
        const { id, reason } = payload;
        
        await supabaseClient
          .from('deletion_requests')
          .update({ status: 'rejected', reason, reviewed_by: user.id, reviewed_at: new Date().toISOString() })
          .eq('id', id);

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'deletion.reject',
            entity: 'deletion_requests',
            entity_id: id,
            diff_json: { reason }
          });

        break;
      }

      case 'update_permission': {
        const { role, action_key, allowed, scope_json } = payload;
        
        await supabaseClient
          .from('action_permissions')
          .upsert({ role, action_key, allowed, scope_json });

        await supabaseClient
          .from('audit_logs')
          .insert({
            actor_user_id: user.id,
            action: 'permission.update',
            entity: 'action_permissions',
            entity_id: null,
            diff_json: { role, action_key, allowed, scope_json }
          });

        break;
      }

      default:
        throw new Error('Unknown action');
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Owner action error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
