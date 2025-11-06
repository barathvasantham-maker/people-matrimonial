import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac } from "https://deno.land/std@0.177.0/node/crypto.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET');
    if (!webhookSecret) {
      console.error('RAZORPAY_WEBHOOK_SECRET not configured');
      return new Response(JSON.stringify({ error: 'Webhook secret not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get signature from headers
    const signature = req.headers.get('x-razorpay-signature');
    if (!signature) {
      console.error('Missing Razorpay signature');
      return new Response(JSON.stringify({ error: 'Missing signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get request body
    const body = await req.text();
    
    // Verify signature
    const expectedSignature = createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      console.error('Invalid Razorpay signature');
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse webhook payload
    const payload = JSON.parse(body);
    const event = payload.event;

    console.log('Received Razorpay webhook:', event);

    // Handle payment.captured event
    if (event === 'payment.captured') {
      const payment = payload.payload.payment.entity;
      const paymentId = payment.id;
      const orderId = payment.order_id;
      const amount = payment.amount; // in minor units (paise)
      const currency = payment.currency;

      console.log(`Processing payment: ${paymentId} for order: ${orderId}`);

      // Initialize Supabase client
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      // Lookup payments_meta by order_id
      const { data: paymentMeta, error: lookupError } = await supabase
        .from('payments_meta')
        .select('buyer_user_id, profile_id')
        .eq('order_id', orderId)
        .single();

      if (lookupError || !paymentMeta) {
        console.error('Payment metadata not found for order:', orderId, lookupError);
        
        // Log error to payments table
        await supabase.from('payments').insert({
          order_id: orderId,
          provider: 'razorpay',
          status: 'failed',
          raw_webhook_json: payload,
        });

        return new Response(JSON.stringify({ error: 'Order not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Log payment to payments table
      await supabase.from('payments').insert({
        order_id: orderId,
        provider: 'razorpay',
        status: 'success',
        raw_webhook_json: payload,
      });

      // Call RPC to handle successful unlock
      const { error: rpcError } = await supabase.rpc('handle_successful_unlock', {
        p_buyer_user_id: paymentMeta.buyer_user_id,
        p_profile_id: paymentMeta.profile_id,
        p_provider: 'razorpay',
        p_order_id: orderId,
        p_payment_id: paymentId,
        p_amount_minor_units: amount,
        p_currency: currency,
      });

      if (rpcError) {
        console.error('Error calling handle_successful_unlock:', rpcError);
        return new Response(JSON.stringify({ error: 'Failed to unlock contact' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      console.log(`Successfully unlocked contact for buyer ${paymentMeta.buyer_user_id}, profile ${paymentMeta.profile_id}`);

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Return 200 for other events (ignore)
    return new Response(JSON.stringify({ success: true, ignored: event }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
