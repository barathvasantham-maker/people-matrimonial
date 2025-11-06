import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Clock, Wallet } from 'lucide-react';

interface PayoutRequest {
  id: string;
  agent_user_id: string;
  amount_minor_units: number;
  currency: string;
  payout_method: string;
  upi_id: string | null;
  bank_account: string | null;
  bank_ifsc: string | null;
  status: string;
  admin_note: string | null;
  created_at: string;
  processed_at: string | null;
  agent_email?: string;
}

const PayoutRequests = () => {
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [transactionRef, setTransactionRef] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPayouts();
  }, []);

  const fetchPayouts = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('payout_requests')
        .select(`
          *,
          users!payout_requests_agent_user_id_fkey(email)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const payoutsWithEmail = data.map((payout: any) => ({
        ...payout,
        agent_email: payout.users?.email || 'Unknown',
      }));

      setPayouts(payoutsWithEmail);
    } catch (error: any) {
      console.error('Error fetching payouts:', error);
      toast.error('Failed to load payout requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (payout: PayoutRequest, action: 'approve' | 'reject') => {
    setSelectedPayout(payout);
    setActionType(action);
    setTransactionRef('');
    setAdminNote('');
    setDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedPayout) return;

    setProcessing(true);

    try {
      // Call edge function to process payout
      const { data, error } = await supabase.functions.invoke('process-payout', {
        body: {
          payoutId: selectedPayout.id,
          action: actionType,
          transactionRef: actionType === 'approve' ? transactionRef : null,
          adminNote: adminNote || null,
        },
      });

      if (error) throw error;

      toast.success(
        actionType === 'approve' 
          ? 'Payout approved and processed successfully' 
          : 'Payout rejected successfully'
      );

      // Refresh the list
      await fetchPayouts();
      setDialogOpen(false);
      setSelectedPayout(null);
    } catch (error: any) {
      console.error('Error processing payout:', error);
      toast.error(error.message || 'Failed to process payout');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'paid':
        return <Badge className="bg-accent"><CheckCircle className="h-3 w-3 mr-1" />Paid</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-muted animate-pulse rounded w-64" />
        <div className="h-64 bg-muted animate-pulse rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Payout Requests</h1>
        <p className="text-muted-foreground">Review and process agent payout requests</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            All Payout Requests
          </CardTitle>
          <CardDescription>
            {payouts.filter(p => p.status === 'pending').length} pending requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          {payouts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No payout requests yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell className="font-medium">{payout.agent_email}</TableCell>
                    <TableCell className="font-semibold">
                      ₹{(payout.amount_minor_units / 100).toFixed(2)}
                    </TableCell>
                    <TableCell className="uppercase">{payout.payout_method}</TableCell>
                    <TableCell className="text-sm">
                      {payout.payout_method === 'upi' && payout.upi_id}
                      {payout.payout_method === 'bank' && (
                        <div>
                          {payout.bank_account}<br />
                          <span className="text-muted-foreground">{payout.bank_ifsc}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(payout.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(payout.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {payout.status === 'pending' && (
                        <div className="flex gap-2 justify-end">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleAction(payout, 'approve')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleAction(payout, 'reject')}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                      {payout.status !== 'pending' && (
                        <span className="text-sm text-muted-foreground">
                          {payout.admin_note || '-'}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'approve' ? 'Approve Payout' : 'Reject Payout'}
            </DialogTitle>
            <DialogDescription>
              {selectedPayout && (
                <>
                  Agent: {selectedPayout.agent_email}<br />
                  Amount: ₹{(selectedPayout.amount_minor_units / 100).toFixed(2)}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {actionType === 'approve' && (
              <div className="space-y-2">
                <Label htmlFor="transactionRef">Transaction Reference / UTR *</Label>
                <Input
                  id="transactionRef"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="Enter UTR or transaction ID"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="adminNote">
                {actionType === 'approve' ? 'Note (Optional)' : 'Rejection Reason *'}
              </Label>
              <Textarea
                id="adminNote"
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder={
                  actionType === 'approve'
                    ? 'Add any additional notes...'
                    : 'Enter reason for rejection...'
                }
                required={actionType === 'reject'}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={processing}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmAction}
              disabled={
                processing ||
                (actionType === 'approve' && !transactionRef.trim()) ||
                (actionType === 'reject' && !adminNote.trim())
              }
              variant={actionType === 'approve' ? 'default' : 'destructive'}
            >
              {processing ? 'Processing...' : actionType === 'approve' ? 'Approve' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PayoutRequests;
