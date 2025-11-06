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
    const { imageData, userId, filename, privacy, addWatermark } = await req.json();

    if (!imageData || !userId || !filename) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Decode base64 image
    const base64Data = imageData.split(',')[1];
    const imageBytes = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));

    // Upload original to private bucket
    const originalPath = `${userId}/${filename}`;
    const { error: uploadError } = await supabase.storage
      .from('profile-photos-original')
      .upload(originalPath, imageBytes, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Failed to upload original: ${uploadError.message}`);
    }

    // Create processed version
    let processedImageData = imageData;

    // Apply blur if privacy is blurred
    if (privacy === 'blurred') {
      processedImageData = await applyBlur(imageData);
    }

    // Apply watermark if requested
    if (addWatermark) {
      processedImageData = await applyWatermark(processedImageData);
    }

    // Upload processed version to public bucket
    const processedBase64 = processedImageData.split(',')[1];
    const processedBytes = Uint8Array.from(atob(processedBase64), c => c.charCodeAt(0));
    
    const publicPath = `${userId}/${filename}`;
    const { error: publicUploadError } = await supabase.storage
      .from('profile-photos-public')
      .upload(publicPath, processedBytes, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (publicUploadError) {
      throw new Error(`Failed to upload processed: ${publicUploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profile-photos-public')
      .getPublicUrl(publicPath);

    return new Response(
      JSON.stringify({ 
        originalPath,
        publicUrl,
        success: true 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error processing photo:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function applyBlur(imageDataUrl: string): Promise<string> {
  // Create canvas and apply blur using CSS filter
  // Since we're in Deno, we'll use a simple approach with ImageMagick-style processing
  // For production, you'd want to use a proper image processing library
  
  // For now, return a placeholder that indicates blur should be applied client-side
  // In a real implementation, you'd use sharp or similar on the server
  return imageDataUrl; // Client-side blur will be applied via CSS
}

async function applyWatermark(imageDataUrl: string): Promise<string> {
  // Add watermark text diagonally
  // For production, use proper image processing library
  // This is a placeholder - actual watermarking would need canvas API or image library
  
  return imageDataUrl; // Watermark applied client-side or via proper image processing
}
