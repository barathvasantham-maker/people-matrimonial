import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle, XCircle, Eye } from "lucide-react";

type PhotoQueueItem = {
  id: string;
  profile_id: string;
  submitted_by: string;
  image_url: string;
  status: string;
  created_at: string;
};

export default function PhotoModeration() {
  const [queue, setQueue] = useState<PhotoQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoQueueItem | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    const { data, error } = await supabase
      .from('photo_moderation_queue')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      toast.error('Failed to load photo queue');
      return;
    }

    setQueue(data || []);
    setLoading(false);
  };

  const handleApprove = async (item: PhotoQueueItem) => {
    setActionLoading(true);
    
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error('Not authenticated');
      setActionLoading(false);
      return;
    }

    const response = await supabase.functions.invoke('owner-actions', {
      body: {
        action: 'approve_photo',
        id: item.id,
        profile_id: item.profile_id
      }
    });

    if (response.error) {
      toast.error('Failed to approve photo');
    } else {
      toast.success('Photo approved');
      fetchQueue();
    }
    
    setActionLoading(false);
  };

  const handleReject = async () => {
    if (!selectedPhoto || !rejectReason.trim()) {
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
        action: 'reject_photo',
        id: selectedPhoto.id,
        reason: rejectReason
      }
    });

    if (response.error) {
      toast.error('Failed to reject photo');
    } else {
      toast.success('Photo rejected');
      setSelectedPhoto(null);
      setRejectReason("");
      fetchQueue();
    }
    
    setActionLoading(false);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Photo Moderation</h1>
        <p className="text-muted-foreground">Review and approve uploaded photos</p>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Preview</TableHead>
              <TableHead>Profile ID</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">Loading...</TableCell>
              </TableRow>
            ) : queue.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">No pending photos</TableCell>
              </TableRow>
            ) : (
              queue.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <img src={item.image_url} alt="Preview" className="w-16 h-16 object-cover rounded" />
                  </TableCell>
                  <TableCell className="font-mono text-sm">{item.profile_id.slice(0, 8)}...</TableCell>
                  <TableCell>{new Date(item.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleApprove(item)}
                        disabled={actionLoading}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setSelectedPhoto(item)}
                        disabled={actionLoading}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(item.image_url, '_blank')}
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

      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Photo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedPhoto && (
              <img src={selectedPhoto.image_url} alt="Preview" className="w-full rounded" />
            )}
            <Textarea
              placeholder="Rejection reason (required)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPhoto(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReject} disabled={actionLoading}>
              Reject Photo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
