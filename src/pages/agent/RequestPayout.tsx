import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Wallet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { z } from 'zod';

const MIN_PAYOUT_AMOUNT = 50000; // ₹500 in minor units

const payoutSchema = z.object({
  amount: z.number().min(MIN_PAYOUT_AMOUNT / 100, `Minimum payout is ₹${MIN_PAYOUT_AMOUNT / 100}`),
  method: z.enum(['upi', 'bank']),
  upiId: z.string().optional(),
  bankAccount: z.string().optional(),
  bankIfsc: z.string().optional(),
}).refine((data) => {
  if (data.method === 'upi') {
    return data.upiId && data.upiId.length > 0;
  }
  if (data.method === 'bank') {
    return data.bankAccount && data.bankIfsc && data.bankAccount.length > 0 && data.bankIfsc.length > 0;
  }
  return true;
}, {
  message: "Please provide all required payment details",
});

const RequestPayout = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [isKycApproved, setIsKycApproved] = useState(false);
  const [payoutMethod, setPayoutMethod] = useState<'upi' | 'bank'>('upi');
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth/signin');
      return;
    }
    if (user) {
      fetchWalletAndKyc();
    }
  }, [user, authLoading, navigate]);

  const fetchWalletAndKyc = async () => {
    try {
      setLoading(true);

      // Fetch KYC status
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('kyc_approved')
        .eq('id', user!.id)
        .single();

      if (userError) throw userError;
      setIsKycApproved(userData?.kyc_approved || false);

      // Fetch wallet balance
      const { data: walletData, error: walletError } = await supabase
        .from('wallets')
        .select('balance_minor_units')
        .eq('owner_id', user!.id)
        .eq('owner_type', 'agent')
        .single();

      if (walletError) throw walletError;
      setWalletBalance(walletData?.balance_minor_units || 0);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load wallet information');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Validate inputs
      const amountInMinorUnits = Math.floor(parseFloat(amount) * 100);
      
      const validationResult = payoutSchema.safeParse({
        amount: parseFloat(amount),
        method: payoutMethod,
        upiId: payoutMethod === 'upi' ? upiId : undefined,
        bankAccount: payoutMethod === 'bank' ? bankAccount : undefined,
        bankIfsc: payoutMethod === 'bank' ? bankIfsc : undefined,
      });

      if (!validationResult.success) {
        toast.error(validationResult.error.errors[0].message);
        return;
      }

      // Check KYC
      if (!isKycApproved) {
        toast.error('Your KYC is not approved. Please complete KYC verification first.');
        return;
      }

      // Check balance
      if (amountInMinorUnits > walletBalance) {
        toast.error('Insufficient wallet balance');
        return;
      }

      // Check minimum threshold
      if (amountInMinorUnits < MIN_PAYOUT_AMOUNT) {
        toast.error(`Minimum payout amount is ₹${MIN_PAYOUT_AMOUNT / 100}`);
        return;
      }

      // Create payout request
      const { error } = await supabase
        .from('payout_requests')
        .insert({
          agent_user_id: user!.id,
          amount_minor_units: amountInMinorUnits,
          currency: 'INR',
          payout_method: payoutMethod,
          upi_id: payoutMethod === 'upi' ? upiId : null,
          bank_account: payoutMethod === 'bank' ? bankAccount : null,
          bank_ifsc: payoutMethod === 'bank' ? bankIfsc : null,
          status: 'pending',
        });

      if (error) throw error;

      toast.success('Payout request submitted successfully');
      
      // Reset form
      setAmount('');
      setUpiId('');
      setBankAccount('');
      setBankIfsc('');
      
      // Refresh wallet balance
      await fetchWalletAndKyc();
      
      // Navigate back to wallet
      setTimeout(() => navigate('/agent/wallet'), 1500);
    } catch (error: any) {
      console.error('Error submitting payout:', error);
      toast.error(error.message || 'Failed to submit payout request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/agent/wallet')}>
          ← Back to Wallet
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Request Payout
          </CardTitle>
          <CardDescription>
            Withdraw your earnings to your bank account or UPI
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Wallet Balance */}
          <div className="mb-6 p-4 bg-muted rounded-lg">
            <div className="text-sm text-muted-foreground mb-1">Available Balance</div>
            <div className="text-2xl font-bold">₹{(walletBalance / 100).toFixed(2)}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Minimum payout: ₹{MIN_PAYOUT_AMOUNT / 100}
            </div>
          </div>

          {/* KYC Status */}
          {!isKycApproved && (
            <Alert className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Your KYC is not approved. Please complete KYC verification to request payouts.
              </AlertDescription>
            </Alert>
          )}

          {isKycApproved && walletBalance >= MIN_PAYOUT_AMOUNT && (
            <Alert className="mb-6 border-accent">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              <AlertDescription className="text-accent-foreground">
                Your account is verified and eligible for payouts.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Payout Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min={MIN_PAYOUT_AMOUNT / 100}
                max={walletBalance / 100}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Min: ₹${MIN_PAYOUT_AMOUNT / 100}`}
                disabled={!isKycApproved || submitting}
                required
              />
            </div>

            {/* Payout Method */}
            <div className="space-y-3">
              <Label>Payout Method</Label>
              <RadioGroup 
                value={payoutMethod} 
                onValueChange={(value: any) => setPayoutMethod(value)}
                disabled={!isKycApproved || submitting}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="upi" id="upi" />
                  <Label htmlFor="upi" className="cursor-pointer">UPI</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bank" id="bank" />
                  <Label htmlFor="bank" className="cursor-pointer">Bank Transfer</Label>
                </div>
              </RadioGroup>
            </div>

            {/* UPI Details */}
            {payoutMethod === 'upi' && (
              <div className="space-y-2">
                <Label htmlFor="upiId">UPI ID</Label>
                <Input
                  id="upiId"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@upi"
                  disabled={!isKycApproved || submitting}
                  required
                />
              </div>
            )}

            {/* Bank Details */}
            {payoutMethod === 'bank' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="bankAccount">Bank Account Number</Label>
                  <Input
                    id="bankAccount"
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    placeholder="Enter account number"
                    disabled={!isKycApproved || submitting}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankIfsc">IFSC Code</Label>
                  <Input
                    id="bankIfsc"
                    type="text"
                    value={bankIfsc}
                    onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
                    placeholder="ABCD0123456"
                    disabled={!isKycApproved || submitting}
                    required
                  />
                </div>
              </>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={!isKycApproved || submitting || walletBalance < MIN_PAYOUT_AMOUNT}
            >
              {submitting ? 'Submitting...' : 'Submit Payout Request'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default RequestPayout;
