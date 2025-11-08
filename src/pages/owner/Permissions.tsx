import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Save } from "lucide-react";

type Permission = {
  id: string;
  role: string;
  action_key: string;
  allowed: boolean;
  scope_json: any;
};

const ACTION_KEYS = [
  { key: 'user.view', label: 'View Users', category: 'Users' },
  { key: 'user.edit', label: 'Edit Users', category: 'Users' },
  { key: 'user.delete', label: 'Delete Users', category: 'Users' },
  { key: 'profile.view', label: 'View Profiles', category: 'Profiles' },
  { key: 'profile.edit', label: 'Edit Profiles', category: 'Profiles' },
  { key: 'profile.delete', label: 'Delete Profiles', category: 'Profiles' },
  { key: 'profile.photo.approve', label: 'Approve Photos', category: 'Profiles' },
  { key: 'agent.view', label: 'View Agents', category: 'Agents' },
  { key: 'agent.kyc.approve', label: 'Approve Agent KYC', category: 'Agents' },
  { key: 'payout.approve', label: 'Approve Payouts', category: 'Finance' },
  { key: 'payment.refund', label: 'Refund Payments', category: 'Finance' },
  { key: 'commission.set', label: 'Set Commissions', category: 'Finance' },
];

export default function Permissions() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    const { data, error } = await supabase
      .from('action_permissions')
      .select('*')
      .eq('role', 'admin');

    if (error) {
      toast.error('Failed to load permissions');
      return;
    }

    setPermissions(data || []);
    setLoading(false);
  };

  const togglePermission = async (actionKey: string, currentValue: boolean) => {
    const newValue = !currentValue;
    
    // Optimistic update
    setPermissions(prev => {
      const existing = prev.find(p => p.action_key === actionKey);
      if (existing) {
        return prev.map(p => p.action_key === actionKey ? { ...p, allowed: newValue } : p);
      } else {
        return [...prev, { 
          id: `temp-${actionKey}`, 
          role: 'admin', 
          action_key: actionKey, 
          allowed: newValue,
          scope_json: {}
        }];
      }
    });
  };

  const handleSave = async () => {
    setSaving(true);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error('Not authenticated');
      setSaving(false);
      return;
    }

    try {
      for (const permission of permissions) {
        await supabase.functions.invoke('owner-actions', {
          body: {
            action: 'update_permission',
            role: 'admin',
            action_key: permission.action_key,
            allowed: permission.allowed,
            scope_json: permission.scope_json || {}
          }
        });
      }

      toast.success('Permissions saved');
      fetchPermissions();
    } catch (error) {
      toast.error('Failed to save permissions');
    }
    
    setSaving(false);
  };

  const getPermissionValue = (actionKey: string) => {
    const perm = permissions.find(p => p.action_key === actionKey);
    return perm?.allowed || false;
  };

  const categories = [...new Set(ACTION_KEYS.map(a => a.category))];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Permissions Matrix</h1>
          <p className="text-muted-foreground">Configure what admins can do</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      {loading ? (
        <Card className="p-6">
          <p className="text-center">Loading permissions...</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {categories.map(category => (
            <Card key={category} className="p-6">
              <h3 className="font-semibold text-lg mb-4">{category}</h3>
              <div className="space-y-3">
                {ACTION_KEYS.filter(a => a.category === category).map(action => (
                  <div key={action.key} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="font-medium">{action.label}</p>
                      <p className="text-sm text-muted-foreground">{action.key}</p>
                    </div>
                    <Switch
                      checked={getPermissionValue(action.key)}
                      onCheckedChange={() => togglePermission(action.key, getPermissionValue(action.key))}
                    />
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
