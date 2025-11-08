import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { AlertCircle, Ban, Eye, Search, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ModerationLog {
  id: string;
  chat_id: string;
  sender_id: string;
  reason: string;
  original_content: string;
  created_at: string;
  sender_email?: string;
}

const Moderation = () => {
  const [logs, setLogs] = useState<ModerationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<ModerationLog | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchModerationLogs();
  }, []);

  const fetchModerationLogs = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('chat_moderation_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      // Get sender emails
      if (data) {
        const logsWithEmails = await Promise.all(
          data.map(async (log) => {
            const { data: userData } = await supabase
              .from('users')
              .select('email')
              .eq('id', log.sender_id)
              .single();

            return {
              ...log,
              sender_email: userData?.email || 'Unknown',
            };
          })
        );

        setLogs(logsWithEmails);
      }
    } catch (error) {
      console.error('Error fetching moderation logs:', error);
      toast.error('Failed to load moderation logs');
    } finally {
      setLoading(false);
    }
  };

  const handleViewChat = (log: ModerationLog) => {
    setSelectedLog(log);
    setDialogOpen(true);
  };

  const handleDeleteChat = async (chatId: string) => {
    if (!confirm('Are you sure you want to delete this chat? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('chats')
        .delete()
        .eq('id', chatId);

      if (error) throw error;

      toast.success('Chat deleted successfully');
      fetchModerationLogs();
    } catch (error) {
      console.error('Error deleting chat:', error);
      toast.error('Failed to delete chat');
    }
  };

  const handleDisableChat = async (chatId: string) => {
    try {
      const { error } = await supabase
        .from('chats')
        .update({ is_active: false })
        .eq('id', chatId);

      if (error) throw error;

      toast.success('Chat disabled successfully');
      fetchModerationLogs();
    } catch (error) {
      console.error('Error disabling chat:', error);
      toast.error('Failed to disable chat');
    }
  };

  const filteredLogs = logs.filter(
    (log) =>
      log.sender_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.original_content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Content Moderation</h1>
        <p className="text-muted-foreground">
          Review and manage flagged messages
        </p>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by user, reason, or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={fetchModerationLogs} variant="outline">
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Flags</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Last 24h</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                logs.filter(
                  (log) =>
                    new Date(log.created_at) >
                    new Date(Date.now() - 24 * 60 * 60 * 1000)
                ).length
              }
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Last 7 days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                logs.filter(
                  (log) =>
                    new Date(log.created_at) >
                    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                ).length
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Moderation Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Flagged Messages</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-20" />
              <p className="text-muted-foreground">No flagged messages found</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Sender</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Preview</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(log.created_at), 'MMM dd, HH:mm')}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{log.sender_email}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="destructive">{log.reason}</Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {log.original_content}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewChat(log)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDisableChat(log.chat_id)}
                          >
                            <Ban className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteChat(log.chat_id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Message Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Flagged Message Details</DialogTitle>
            <DialogDescription>
              Review the full content of the flagged message
            </DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-1">Sender</p>
                <p className="text-sm text-muted-foreground">
                  {selectedLog.sender_email}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Reason</p>
                <Badge variant="destructive">{selectedLog.reason}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Date</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(selectedLog.created_at), 'PPpp')}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Original Content</p>
                <div className="p-3 bg-muted rounded-md">
                  <p className="text-sm break-words">
                    {selectedLog.original_content}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    handleDisableChat(selectedLog.chat_id);
                    setDialogOpen(false);
                  }}
                >
                  Disable Chat
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDialogOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Moderation;