import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle, XCircle, Eye } from "lucide-react";

type ChangeRequest = {
  id: string;
  profile_id: string;
  requested_by: string;
  change_json: any;
  status: string;
  created_at: string;
};

export default function ProfileEdits() {
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ChangeRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'approve' | 'reject'>('approve');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    const { data, error } = await supabase
      .from('profile_change_requests')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      toast.error('Failed to load change requests');
      return;
    }

    setRequests(data || []);
    setLoading(false);
  };

  const handleApprove = async (request: ChangeRequest) => {
    setActionLoading(true);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error('Not authenticated');
      setActionLoading(false);
      return;
    }

    const response = await supabase.functions.invoke('owner-actions', {
      body: {
        action: 'approve_profile_change',
        id: request.id
      }
    });

    if (response.error) {
      toast.error('Failed to approve changes');
    } else {
      toast.success('Changes approved');
      fetchRequests();
    }
    
    setActionLoading(false);
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setActionLoading(true);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error('Not authenticated');
      setActionLoading(false);
      return;
    }

    const response = await supabase.functions.invoke('owner-actions', {
      body: {
        action: 'reject_profile_change',
        id: selectedRequest.id,
        reason: rejectReason
      }
    });

    if (response.error) {
      toast.error('Failed to reject changes');
    } else {
      toast.success('Changes rejected');
      setSelectedRequest(null);
      setRejectReason("");
      fetchRequests();
    }
    
    setActionLoading(false);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Profile Edit Requests</h1>
        <p className="text-muted-foreground">Review and approve profile modifications</p>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Profile ID</TableHead>
              <TableHead>Changes</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">Loading...</TableCell>
              </TableRow>
            ) : requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">No pending edit requests</TableCell>
              </TableRow>
            ) : (
              requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-mono text-sm">{request.profile_id.slice(0, 8)}...</TableCell>
                  <TableCell>
                    <code className="text-xs">{Object.keys(request.change_json).join(', ')}</code>
                  </TableCell>
                  <TableCell>{new Date(request.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{request.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleApprove(request)}
                        disabled={actionLoading}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setSelectedRequest(request);
                          setViewMode('reject');
                        }}
                        disabled={actionLoading}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedRequest(request);
                          setViewMode('approve');
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{viewMode === 'approve' ? 'View Changes' : 'Reject Changes'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedRequest && (
              <div className="bg-muted p-4 rounded-lg">
                <pre className="text-xs overflow-auto">{JSON.stringify(selectedRequest.change_json, null, 2)}</pre>
              </div>
            )}
            {viewMode === 'reject' && (
              <Textarea
                placeholder="Rejection reason (required)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)}>Close</Button>
            {viewMode === 'reject' && (
              <Button variant="destructive" onClick={handleReject} disabled={actionLoading}>
                Reject Changes
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
