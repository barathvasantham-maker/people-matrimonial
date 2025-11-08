import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Search, UserX, UserCheck, ShieldCheck } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface User {
  id: string;
  email: string;
  role: string;
  is_suspended: boolean;
  created_at: string;
}

export default function PeopleManagement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'all';
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<string>("");
  const [showRoleDialog, setShowRoleDialog] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Failed to load users');
      console.error(error);
    } else {
      setUsers(data || []);
    }
    setLoading(false);
  };

  const handleSuspendToggle = async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase.functions.invoke('owner-actions', {
      body: {
        action: currentStatus ? 'unsuspend_user' : 'suspend_user',
        user_id: userId,
      },
    });

    if (error) {
      toast.error('Failed to update user status');
      console.error(error);
    } else {
      toast.success(`User ${currentStatus ? 'unsuspended' : 'suspended'} successfully`);
      fetchUsers();
    }
  };

  const handleRoleChange = (user: User, role: string) => {
    setSelectedUser(user);
    setNewRole(role);
    setShowRoleDialog(true);
  };

  const confirmRoleChange = async () => {
    if (!selectedUser || !newRole) return;

    const { error } = await supabase
      .from('users')
      .update({ role: newRole as 'admin' | 'agent' | 'user' })
      .eq('id', selectedUser.id);

    if (error) {
      toast.error('Failed to update user role');
      console.error(error);
    } else {
      toast.success(`User role updated to ${newRole}`);
      fetchUsers();
    }

    setShowRoleDialog(false);
    setSelectedUser(null);
    setNewRole("");
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const usersByRole = {
    all: filteredUsers,
    user: filteredUsers.filter(u => u.role === 'user'),
    agent: filteredUsers.filter(u => u.role === 'agent'),
    admin: filteredUsers.filter(u => u.role === 'admin'),
    owner: filteredUsers.filter(u => u.role === 'owner'),
  };

  const renderUserList = (users: User[]) => (
    <div className="space-y-3">
      {users.map((user) => (
        <Card key={user.id} className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h3 className="font-semibold">{user.email}</h3>
                <Badge variant={user.role === 'owner' ? 'default' : 'secondary'} className="capitalize">
                  {user.role}
                </Badge>
                {user.is_suspended && (
                  <Badge variant="destructive">Suspended</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Joined {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>

            {user.role !== 'owner' && (
              <div className="flex items-center gap-2">
                <Select
                  value={user.role}
                  onValueChange={(value) => handleRoleChange(user, value)}
                >
                  <SelectTrigger className="w-[140px]">
                    <ShieldCheck className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="agent">Agent</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant={user.is_suspended ? "outline" : "destructive"}
                  size="sm"
                  onClick={() => handleSuspendToggle(user.id, user.is_suspended)}
                  className="gap-2"
                >
                  {user.is_suspended ? (
                    <>
                      <UserCheck className="h-4 w-4" />
                      Unsuspend
                    </>
                  ) : (
                    <>
                      <UserX className="h-4 w-4" />
                      Suspend
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </Card>
      ))}
      {users.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No users found</p>
        </Card>
      )}
    </div>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/owner')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-bold mb-2">People Management</h1>
          <p className="text-muted-foreground">Manage all users and their roles</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Tabs defaultValue={defaultTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All ({usersByRole.all.length})</TabsTrigger>
            <TabsTrigger value="user">Users ({usersByRole.user.length})</TabsTrigger>
            <TabsTrigger value="agent">Agents ({usersByRole.agent.length})</TabsTrigger>
            <TabsTrigger value="admin">Admins ({usersByRole.admin.length})</TabsTrigger>
            <TabsTrigger value="owner">Owners ({usersByRole.owner.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            {renderUserList(usersByRole.all)}
          </TabsContent>
          <TabsContent value="user" className="mt-6">
            {renderUserList(usersByRole.user)}
          </TabsContent>
          <TabsContent value="agent" className="mt-6">
            {renderUserList(usersByRole.agent)}
          </TabsContent>
          <TabsContent value="admin" className="mt-6">
            {renderUserList(usersByRole.admin)}
          </TabsContent>
          <TabsContent value="owner" className="mt-6">
            {renderUserList(usersByRole.owner)}
          </TabsContent>
        </Tabs>
      )}

      <AlertDialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change User Role?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to change {selectedUser?.email}'s role from{" "}
              <span className="font-semibold">{selectedUser?.role}</span> to{" "}
              <span className="font-semibold">{newRole}</span>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRoleChange}>
              Confirm Change
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
