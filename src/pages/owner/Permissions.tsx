import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Save, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Permission {
  id: string;
  role: string;
  action_key: string;
  allowed: boolean;
  scope_json: any;
}

interface User {
  id: string;
  email: string;
  role: string;
}

interface UserPermission {
  id: string;
  user_id: string;
  action_key: string;
  allowed: boolean;
  scope_json: any;
}

export default function Permissions() {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [userPermissions, setUserPermissions] = useState<UserPermission[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPermissions();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchUserPermissions(selectedUser);
    }
  }, [selectedUser]);

  const fetchPermissions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('action_permissions')
      .select('*')
      .order('role', { ascending: true });

    if (error) {
      toast.error('Failed to load permissions');
      console.error(error);
    } else {
      setPermissions(data || []);
    }
    setLoading(false);
  };

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, role')
      .order('email', { ascending: true });

    if (!error && data) {
      setUsers(data);
    }
  };

  const fetchUserPermissions = async (userId: string) => {
    const { data, error } = await supabase
      .from('role_overrides')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      toast.error('Failed to load user permissions');
      console.error(error);
    } else {
      setUserPermissions(data || []);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const updates = permissions.map(p => ({
      id: p.id,
      allowed: p.allowed,
    }));

    for (const update of updates) {
      const { error } = await supabase
        .from('action_permissions')
        .update({ allowed: update.allowed })
        .eq('id', update.id);

      if (error) {
        toast.error('Failed to save some permissions');
        console.error(error);
        setSaving(false);
        return;
      }
    }

    toast.success('Permissions saved successfully');
    setSaving(false);
  };

  const handleAddUserPermission = async (actionKey: string) => {
    if (!selectedUser) return;

    const { error } = await supabase
      .from('role_overrides')
      .insert({
        user_id: selectedUser,
        action_key: actionKey,
        allowed: true,
        scope_json: {},
      });

    if (error) {
      toast.error('Failed to add permission');
      console.error(error);
    } else {
      toast.success('Permission added');
      fetchUserPermissions(selectedUser);
    }
  };

  const handleToggleUserPermission = async (permissionId: string, currentValue: boolean) => {
    const { error } = await supabase
      .from('role_overrides')
      .update({ allowed: !currentValue })
      .eq('id', permissionId);

    if (error) {
      toast.error('Failed to update permission');
      console.error(error);
    } else {
      toast.success('Permission updated');
      if (selectedUser) fetchUserPermissions(selectedUser);
    }
  };

  const handleDeleteUserPermission = async (permissionId: string) => {
    const { error } = await supabase
      .from('role_overrides')
      .delete()
      .eq('id', permissionId);

    if (error) {
      toast.error('Failed to delete permission');
      console.error(error);
    } else {
      toast.success('Permission removed');
      if (selectedUser) fetchUserPermissions(selectedUser);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/owner')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-bold mb-2">Permissions Matrix</h1>
          <p className="text-muted-foreground">Configure role-based and user-specific permissions</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Tabs defaultValue="roles" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="roles">Role Permissions</TabsTrigger>
            <TabsTrigger value="users">User-Specific Permissions</TabsTrigger>
          </TabsList>

          <TabsContent value="roles" className="space-y-6">
            {['admin', 'agent', 'user'].map((role) => {
              const rolePermissions = permissions.filter(p => p.role === role);
              
              return (
                <Card key={role} className="p-6">
                  <h3 className="font-semibold mb-4 capitalize text-lg">{role} Permissions</h3>
                  <div className="space-y-3">
                    {rolePermissions.map((permission) => (
                      <div key={permission.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Checkbox
                            id={permission.id}
                            checked={permission.allowed}
                            onCheckedChange={(checked) => {
                              setPermissions(permissions.map(p =>
                                p.id === permission.id ? { ...p, allowed: checked as boolean } : p
                              ));
                            }}
                          />
                          <Label htmlFor={permission.id} className="cursor-pointer">
                            <span className="font-medium">{permission.action_key.replace(/_/g, ' ')}</span>
                          </Label>
                        </div>
                      </div>
                    ))}
                    {rolePermissions.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No permissions defined for this role
                      </p>
                    )}
                  </div>
                </Card>
              );
            })}

            <div className="flex justify-end">
              <Button onClick={handleSave} disabled={saving} className="gap-2">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save All Changes'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card className="p-6">
              <Label className="mb-2 block">Select User</Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a user..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.email} ({user.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Card>

            {selectedUser && (
              <>
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Custom Permissions</h3>
                    <Button
                      size="sm"
                      onClick={() => handleAddUserPermission('custom_action')}
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Permission
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {userPermissions.map((permission) => (
                      <div key={permission.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Checkbox
                            checked={permission.allowed}
                            onCheckedChange={() => handleToggleUserPermission(permission.id, permission.allowed)}
                          />
                          <span className="font-medium">{permission.action_key.replace(/_/g, ' ')}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUserPermission(permission.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                    {userPermissions.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No custom permissions for this user
                      </p>
                    )}
                  </div>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
