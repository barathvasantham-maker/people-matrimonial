import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Eye, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Report = {
  id: string;
  target_profile_id: string;
  reporter_user_id: string | null;
  reason: string;
  status: string;
  created_at: string;
  admin_note: string | null;
  profiles?: {
    user_display_id: string;
  };
};

export default function ReportedProfiles() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        profiles:target_profile_id (
          user_display_id
        )
      `)
      .eq('status', 'open')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Failed to load reports');
      return;
    }

    setReports(data || []);
    setLoading(false);
  };

  const handleResolve = async (reportId: string, action: 'dismiss' | 'action_taken') => {
    setActionLoading(true);

    const { error } = await supabase
      .from('reports')
      .update({
        status: 'resolved',
        admin_note: adminNote || (action === 'dismiss' ? 'Dismissed - No action needed' : 'Action taken'),
        resolved_at: new Date().toISOString(),
      })
      .eq('id', reportId);

    if (error) {
      toast.error('Failed to resolve report');
    } else {
      toast.success(`Report ${action === 'dismiss' ? 'dismissed' : 'resolved'}`);
      setSelectedReport(null);
      setAdminNote("");
      fetchReports();
    }
    
    setActionLoading(false);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Reported Profiles</h1>
        <p className="text-muted-foreground">Review and take action on reported profiles</p>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Profile ID</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Reported</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">Loading...</TableCell>
              </TableRow>
            ) : reports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">No pending reports</TableCell>
              </TableRow>
            ) : (
              reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-mono text-sm">
                    {report.profiles?.user_display_id || report.target_profile_id.slice(0, 8) + '...'}
                  </TableCell>
                  <TableCell className="max-w-md truncate">{report.reason}</TableCell>
                  <TableCell>{new Date(report.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={report.status === 'open' ? 'default' : 'secondary'}>
                      {report.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/profile/${report.target_profile_id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => {
                          setSelectedReport(report);
                          setAdminNote("");
                        }}
                        disabled={actionLoading}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Resolve
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Report</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedReport && (
              <>
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm font-medium mb-2">Report Reason:</p>
                  <p className="text-sm">{selectedReport.reason}</p>
                </div>
                <Textarea
                  placeholder="Admin notes (optional)"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReport(null)}>Cancel</Button>
            <Button 
              variant="secondary" 
              onClick={() => selectedReport && handleResolve(selectedReport.id, 'dismiss')}
              disabled={actionLoading}
            >
              <XCircle className="h-4 w-4 mr-1" />
              Dismiss
            </Button>
            <Button 
              onClick={() => selectedReport && handleResolve(selectedReport.id, 'action_taken')}
              disabled={actionLoading}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Mark as Resolved
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
