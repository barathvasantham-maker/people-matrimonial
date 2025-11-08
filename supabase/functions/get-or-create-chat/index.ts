import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { otherUserId } = await req.json();
    
    if (!otherUserId) {
      throw new Error('otherUserId is required');
    }

    // Get environment variables
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Create Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get auth user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    console.log('User authenticated:', user.id);

    // Ensure user_a is always the smaller UUID
    const [userA, userB] = [user.id, otherUserId].sort();

    console.log('Looking for chat between:', userA, userB);

    // Check if chat already exists
    const { data: existingChat, error: fetchError } = await supabase
      .from('chats')
      .select('*')
      .eq('user_a', userA)
      .eq('user_b', userB)
      .maybeSingle();

    if (fetchError) {
      console.error('Error fetching chat:', fetchError);
      throw fetchError;
    }

    if (existingChat) {
      console.log('Chat already exists:', existingChat.id);
      return new Response(
        JSON.stringify({ chatId: existingChat.id, created: false }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create new chat (will fail if mutual unlock doesn't exist due to RLS)
    const { data: newChat, error: insertError } = await supabase
      .from('chats')
      .insert({
        user_a: userA,
        user_b: userB,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating chat:', insertError);
      
      if (insertError.code === '42501') {
        // Permission denied - likely no mutual unlock
        return new Response(
          JSON.stringify({ 
            error: 'Both users must unlock each other before chatting',
            code: 'NO_MUTUAL_UNLOCK'
          }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw insertError;
    }

    console.log('Chat created:', newChat.id);

    return new Response(
      JSON.stringify({ chatId: newChat.id, created: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in get-or-create-chat function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});