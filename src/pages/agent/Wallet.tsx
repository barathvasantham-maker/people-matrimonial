import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Wallet as WalletIcon, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface Transaction {
  id: string;
  direction: 'credit' | 'debit';
  amount_minor_units: number;
  source: string;
  note?: string;
  created_at: string;
}

const Wallet = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [minPayoutThreshold, setMinPayoutThreshold] = useState(50000); // ₹500 default
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [payoutForm, setPayoutForm] = useState({
    amount: '',
    method: 'bank_transfer',
    bankAccount: '',
    bankIfsc: '',
    upiId: '',
  });

  useEffect(() => {
    if (user) {
      fetchWalletData();
      fetchMinThreshold();
    }
  }, [user]);

  const fetchMinThreshold = async () => {
    const { data } = await supabase
      .from('configs')
      .select('value_json')
      .eq('key', 'min_payout_threshold_minor_units')
      .maybeSingle();

    if (data?.value_json) {
      setMinPayoutThreshold(data.value_json as number);
    }
  };

  const fetchWalletData = async () => {
    // Get wallet balance
    const { data: wallet } = await supabase
      .from('wallets')
      .select('id, balance_minor_units')
      .eq('owner_id', user?.id)
      .eq('owner_type', 'agent')
      .maybeSingle();

    if (wallet) {
      setBalance(wallet.balance_minor_units);

      // Get transactions
      const { data: txns } = await supabase
        .from('wallet_txns')
        .select('*')
        .eq('wallet_id', wallet.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (txns) {
        setTransactions(txns);
      }
    }

    setLoading(false);
  };

  const handlePayoutRequest = async () => {
    const amount = parseFloat(payoutForm.amount) * 100; // Convert to paise

    if (amount < minPayoutThreshold) {
      toast.error(`Minimum payout amount is ₹${(minPayoutThreshold / 100).toFixed(2)}`);
      return;
    }

    if (amount > balance) {
      toast.error('Insufficient balance');
      return;
    }

    if (payoutForm.method === 'bank_transfer' && (!payoutForm.bankAccount || !payoutForm.bankIfsc)) {
      toast.error('Please provide bank account details');
      return;
    }

    if (payoutForm.method === 'upi' && !payoutForm.upiId) {
      toast.error('Please provide UPI ID');
      return;
    }

    const { error } = await supabase.from('payout_requests').insert([{
      agent_user_id: user?.id!,
      amount_minor_units: amount,
      payout_method: payoutForm.method as 'bank' | 'upi',
      bank_account: payoutForm.method === 'bank_transfer' ? payoutForm.bankAccount : null,
      bank_ifsc: payoutForm.method === 'bank_transfer' ? payoutForm.bankIfsc : null,
      upi_id: payoutForm.method === 'upi' ? payoutForm.upiId : null,
      status: 'pending',
    }]);

    if (error) {
      toast.error('Failed to submit payout request');
    } else {
      toast.success('Payout request submitted successfully');
      setIsPayoutModalOpen(false);
      setPayoutForm({
        amount: '',
        method: 'bank_transfer',
        bankAccount: '',
        bankIfsc: '',
        upiId: '',
      });
      fetchWalletData();
    }
  };

  const formatCurrency = (minorUnits: number) => {
    return `₹${(minorUnits / 100).toFixed(2)}`;
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Wallet & Payouts</h1>
        <p className="text-muted-foreground">Manage your earnings and request payouts</p>
      </div>

      {/* Balance Card */}
      <Card className="mb-6 bg-gradient-to-br from-primary/10 to-accent/10">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Available Balance</p>
              <p className="text-4xl font-bold">{formatCurrency(balance)}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Minimum payout: {formatCurrency(minPayoutThreshold)}
              </p>
            </div>
            <WalletIcon className="h-16 w-16 text-primary" />
          </div>
          <div className="mt-6 flex gap-3">
            <Dialog open={isPayoutModalOpen} onOpenChange={setIsPayoutModalOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="lg" 
                  disabled={balance < minPayoutThreshold}
                  className="flex-1"
                >
                  Request Payout
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Request Payout</DialogTitle>
                  <DialogDescription>
                    Funds will be transferred within T+3 business days
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (₹)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder={`Min: ${(minPayoutThreshold / 100).toFixed(0)}`}
                      value={payoutForm.amount}
                      onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Payout Method</Label>
                    <RadioGroup value={payoutForm.method} onValueChange={(value) => setPayoutForm({ ...payoutForm, method: value })}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="bank_transfer" id="bank" />
                        <Label htmlFor="bank">Bank Transfer</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="upi" id="upi" />
                        <Label htmlFor="upi">UPI</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {payoutForm.method === 'bank_transfer' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="account">Bank Account Number</Label>
                        <Input
                          id="account"
                          value={payoutForm.bankAccount}
                          onChange={(e) => setPayoutForm({ ...payoutForm, bankAccount: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ifsc">IFSC Code</Label>
                        <Input
                          id="ifsc"
                          value={payoutForm.bankIfsc}
                          onChange={(e) => setPayoutForm({ ...payoutForm, bankIfsc: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  {payoutForm.method === 'upi' && (
                    <div className="space-y-2">
                      <Label htmlFor="upi">UPI ID</Label>
                      <Input
                        id="upi"
                        placeholder="yourname@upi"
                        value={payoutForm.upiId}
                        onChange={(e) => setPayoutForm({ ...payoutForm, upiId: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5" />
                    <p className="text-sm text-orange-900">
                      Payout will be processed within 3 business days after approval
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsPayoutModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handlePayoutRequest}>
                    Submit Request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Note</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No transactions yet
                  </TableCell>
                </TableRow>
              ) : (
                (() => {
                  let runningBalance = balance;
                  return transactions.map((txn, index) => {
                    const balanceAtTxn = runningBalance;
                    if (index < transactions.length - 1) {
                      runningBalance -= (txn.direction === 'credit' ? txn.amount_minor_units : -txn.amount_minor_units);
                    }
                    
                    return (
                      <TableRow key={txn.id}>
                        <TableCell className="text-sm">
                          {format(new Date(txn.created_at), 'MMM d, yyyy HH:mm')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {txn.direction === 'credit' ? (
                              <TrendingUp className="h-4 w-4 text-green-500" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-red-500" />
                            )}
                            <span className="capitalize">{txn.direction}</span>
                          </div>
                        </TableCell>
                        <TableCell className="capitalize">{txn.source.replace('_', ' ')}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {txn.note || '-'}
                        </TableCell>
                        <TableCell className={`text-right font-medium ${txn.direction === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                          {txn.direction === 'credit' ? '+' : '-'}{formatCurrency(txn.amount_minor_units)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(balanceAtTxn)}
                        </TableCell>
                      </TableRow>
                    );
                  });
                })()
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Wallet;
