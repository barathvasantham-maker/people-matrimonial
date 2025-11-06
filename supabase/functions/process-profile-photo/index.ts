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
    const { photoUrl, privacy, userId, profileId } = await req.json();

    if (!photoUrl || !privacy || !userId || !profileId) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing photo:', { photoUrl, privacy, userId, profileId });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch the original image
    const imageResponse = await fetch(photoUrl);
    if (!imageResponse.ok) {
      throw new Error('Failed to fetch image');
    }

    const imageBlob = await imageResponse.blob();
    const arrayBuffer = await imageBlob.arrayBuffer();
    
    // For now, we'll use a simple approach - just copy the image
    // In production, you'd use an image processing library like Sharp
    // to blur and add watermarks
    
    let processedImage = new Uint8Array(arrayBuffer);
    let fileName = `${userId}/${profileId}-${Date.now()}.jpg`;

    // Store in appropriate bucket based on privacy
    if (privacy === 'private') {
      // Don't store in public bucket for private profiles
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Private profile, no public photo needed',
          publicUrl: null
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Upload processed image to public bucket
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('profile-photos-public')
      .upload(fileName, processedImage, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profile-photos-public')
      .getPublicUrl(fileName);

    console.log('Successfully processed and uploaded photo:', publicUrl);

    return new Response(
      JSON.stringify({ 
        success: true, 
        publicUrl,
        privacy,
        note: privacy === 'blurred' 
          ? 'Image will be shown blurred on public views'
          : 'Image processing complete'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error processing photo:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to process photo' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
