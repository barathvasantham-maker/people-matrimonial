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
    const { message, chatId, recipientId } = await req.json();
    
    if (!message || !chatId || !recipientId) {
      throw new Error('Missing required fields');
    }

    console.log('Moderating message:', { chatId, messageLength: message.length });

    // Get environment variables
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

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

    // Rate limiting: Check message count in last minute
    const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
    const { count } = await supabase
      .from('chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('sender_id', user.id)
      .gte('created_at', oneMinuteAgo);

    if (count && count >= 5) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please slow down.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Moderate message using Lovable AI
    const moderationResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-lite',
        messages: [
          {
            role: 'system',
            content: `You are a content moderation system for a matrimonial platform. Analyze if the message contains:
- Sexual content or explicit language
- Abusive language, threats, or harassment
- Phone numbers, email addresses, or external contact info
- Inappropriate requests

Respond with JSON only: {"flagged": true/false, "reason": "brief reason if flagged"}`
          },
          {
            role: 'user',
            content: `Moderate this message: "${message}"`
          }
        ],
        temperature: 0.1,
      }),
    });

    if (!moderationResponse.ok) {
      console.error('AI moderation failed:', moderationResponse.status);
      // Fallback to regex-based moderation
      const flagged = checkMessageWithRegex(message);
      
      if (flagged) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            flagged: true, 
            reason: 'Message contains inappropriate content' 
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } else {
      const moderationData = await moderationResponse.json();
      let result;
      
      try {
        // Parse the AI response
        const content = moderationData.choices[0].message.content;
        result = JSON.parse(content);
      } catch (e) {
        console.error('Failed to parse AI response:', e);
        result = { flagged: false };
      }

      console.log('Moderation result:', result);

      if (result.flagged) {
        // Log the violation
        await supabase.from('chat_moderation_logs').insert({
          chat_id: chatId,
          sender_id: user.id,
          reason: result.reason || 'Inappropriate content',
          original_content: message,
        });

        console.log('Message flagged:', result.reason);

        return new Response(
          JSON.stringify({ 
            success: false, 
            flagged: true, 
            reason: result.reason || 'Message contains inappropriate content'
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Message passed moderation - insert it
    const { data: messageData, error: insertError } = await supabase
      .from('chat_messages')
      .insert({
        chat_id: chatId,
        sender_id: user.id,
        message_text: message,
        message_type: 'text',
      })
      .select()
      .single();

    if (insertError) {
      console.error('Failed to insert message:', insertError);
      throw insertError;
    }

    console.log('Message sent successfully:', messageData.id);

    return new Response(
      JSON.stringify({ success: true, message: messageData }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in moderate-message function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Fallback regex-based moderation
function checkMessageWithRegex(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  
  // Inappropriate terms (basic list)
  const bannedWords = [
    'sex', 'nude', 'naked', 'porn', 'xxx', 'fuck', 'bitch', 'asshole',
    'whatsapp', 'telegram', '@gmail', '@yahoo', 'phone:', 'call me',
  ];
  
  // Check for phone numbers (basic pattern)
  const phonePattern = /\d{10}|\d{3}[-.\s]\d{3}[-.\s]\d{4}/;
  
  return bannedWords.some(word => lowerMessage.includes(word)) || 
         phonePattern.test(message);
}