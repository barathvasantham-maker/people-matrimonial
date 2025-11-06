import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { payoutId, action, transactionRef, adminNote } = await req.json();

    if (!payoutId || !action || !['approve', 'reject'].includes(action)) {
      return new Response(
        JSON.stringify({ error: 'Invalid parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing payout:', { payoutId, action });

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch payout request details
    const { data: payout, error: payoutError } = await supabase
      .from('payout_requests')
      .select(`
        *,
        users!payout_requests_agent_user_id_fkey(email)
      `)
      .eq('id', payoutId)
      .single();

    if (payoutError || !payout) {
      throw new Error('Payout request not found');
    }

    if (payout.status !== 'pending') {
      throw new Error('Payout request has already been processed');
    }

    const agentEmail = payout.users?.email;
    const amountDisplay = `₹${(payout.amount_minor_units / 100).toFixed(2)}`;

    if (action === 'approve') {
      if (!transactionRef || transactionRef.trim() === '') {
        throw new Error('Transaction reference is required for approval');
      }

      // Get agent's wallet
      const { data: wallet, error: walletError } = await supabase
        .from('wallets')
        .select('id, balance_minor_units')
        .eq('owner_id', payout.agent_user_id)
        .eq('owner_type', 'agent')
        .single();

      if (walletError || !wallet) {
        throw new Error('Agent wallet not found');
      }

      // Check if wallet has sufficient balance
      if (wallet.balance_minor_units < payout.amount_minor_units) {
        throw new Error('Insufficient wallet balance');
      }

      // Create debit transaction
      const { error: txnError } = await supabase
        .from('wallet_txns')
        .insert({
          wallet_id: wallet.id,
          direction: 'debit',
          amount_minor_units: payout.amount_minor_units,
          source: 'payout',
          reference_id: payoutId,
          note: `Payout approved - Ref: ${transactionRef}`,
        });

      if (txnError) {
        console.error('Transaction error:', txnError);
        throw new Error('Failed to create wallet transaction');
      }

      // Update wallet balance
      const { error: updateError } = await supabase
        .from('wallets')
        .update({
          balance_minor_units: wallet.balance_minor_units - payout.amount_minor_units,
        })
        .eq('id', wallet.id);

      if (updateError) {
        console.error('Wallet update error:', updateError);
        throw new Error('Failed to update wallet balance');
      }

      // Update payout request status
      const { error: payoutUpdateError } = await supabase
        .from('payout_requests')
        .update({
          status: 'paid',
          processed_at: new Date().toISOString(),
          admin_note: `Approved - UTR: ${transactionRef}${adminNote ? '. ' + adminNote : ''}`,
        })
        .eq('id', payoutId);

      if (payoutUpdateError) {
        console.error('Payout update error:', payoutUpdateError);
        throw new Error('Failed to update payout status');
      }

      // Send approval email
      if (agentEmail) {
        try {
          await resend.emails.send({
            from: 'People Matrimony <onboarding@resend.dev>',
            to: [agentEmail],
            subject: 'Payout Approved - Payment Processed',
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                <style>
                  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                  .header { background: linear-gradient(135deg, #3b82f6, #1e40af); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                  .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                  .amount { font-size: 32px; font-weight: bold; color: #10b981; margin: 20px 0; }
                  .details { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
                  .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
                  .detail-label { color: #6b7280; }
                  .detail-value { font-weight: 600; }
                  .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px; }
                  .success { background: #d1fae5; color: #065f46; padding: 15px; border-radius: 6px; margin: 20px 0; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <h1>✅ Payout Approved</h1>
                  </div>
                  <div class="content">
                    <div class="success">
                      Your payout request has been approved and the amount has been transferred to your account.
                    </div>
                    
                    <div class="amount">${amountDisplay}</div>
                    
                    <div class="details">
                      <div class="detail-row">
                        <span class="detail-label">Payment Method</span>
                        <span class="detail-value">${payout.payout_method.toUpperCase()}</span>
                      </div>
                      ${payout.payout_method === 'upi' ? `
                        <div class="detail-row">
                          <span class="detail-label">UPI ID</span>
                          <span class="detail-value">${payout.upi_id}</span>
                        </div>
                      ` : `
                        <div class="detail-row">
                          <span class="detail-label">Account Number</span>
                          <span class="detail-value">${payout.bank_account}</span>
                        </div>
                        <div class="detail-row">
                          <span class="detail-label">IFSC Code</span>
                          <span class="detail-value">${payout.bank_ifsc}</span>
                        </div>
                      `}
                      <div class="detail-row">
                        <span class="detail-label">Transaction Reference</span>
                        <span class="detail-value">${transactionRef}</span>
                      </div>
                      <div class="detail-row">
                        <span class="detail-label">Processed Date</span>
                        <span class="detail-value">${new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    ${adminNote ? `<p><strong>Note:</strong> ${adminNote}</p>` : ''}
                    
                    <p>The funds should appear in your account within 1-3 business days.</p>
                    
                    <div class="footer">
                      <p>Thank you for being a valued agent of People Matrimony</p>
                      <p>© 2024 People Matrimony. All rights reserved.</p>
                    </div>
                  </div>
                </div>
              </body>
              </html>
            `,
          });
        } catch (emailError) {
          console.error('Email error:', emailError);
          // Don't fail the whole operation if email fails
        }
      }

      console.log('Payout approved successfully');

    } else if (action === 'reject') {
      if (!adminNote || adminNote.trim() === '') {
        throw new Error('Rejection reason is required');
      }

      // Update payout request status
      const { error: payoutUpdateError } = await supabase
        .from('payout_requests')
        .update({
          status: 'rejected',
          processed_at: new Date().toISOString(),
          admin_note: adminNote,
        })
        .eq('id', payoutId);

      if (payoutUpdateError) {
        console.error('Payout update error:', payoutUpdateError);
        throw new Error('Failed to update payout status');
      }

      // Send rejection email
      if (agentEmail) {
        try {
          await resend.emails.send({
            from: 'People Matrimony <onboarding@resend.dev>',
            to: [agentEmail],
            subject: 'Payout Request Rejected',
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                <style>
                  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                  .header { background: linear-gradient(135deg, #ef4444, #b91c1c); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                  .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                  .amount { font-size: 32px; font-weight: bold; color: #6b7280; margin: 20px 0; }
                  .warning { background: #fee2e2; color: #991b1b; padding: 15px; border-radius: 6px; margin: 20px 0; }
                  .reason { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #ef4444; }
                  .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <h1>❌ Payout Request Rejected</h1>
                  </div>
                  <div class="content">
                    <div class="warning">
                      Your payout request has been rejected by our admin team.
                    </div>
                    
                    <div class="amount">${amountDisplay}</div>
                    
                    <div class="reason">
                      <strong>Rejection Reason:</strong><br/>
                      ${adminNote}
                    </div>
                    
                    <p>Your wallet balance remains unchanged. The requested amount is still available in your wallet.</p>
                    
                    <p>If you have questions about this rejection, please contact our support team.</p>
                    
                    <div class="footer">
                      <p>© 2024 People Matrimony. All rights reserved.</p>
                    </div>
                  </div>
                </div>
              </body>
              </html>
            `,
          });
        } catch (emailError) {
          console.error('Email error:', emailError);
          // Don't fail the whole operation if email fails
        }
      }

      console.log('Payout rejected successfully');
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Payout ${action}ed successfully`,
        action,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error processing payout:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to process payout' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
