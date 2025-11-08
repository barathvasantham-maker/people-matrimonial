import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle, XCircle, UserPlus } from "lucide-react";

type AdminEmployee = {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  kyc_status: string;
  is_enabled: boolean;
  created_at: string;
};

export default function AdminEmployees() {
  const [employees, setEmployees] = useState<AdminEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    const { data, error } = await supabase
      .from('admin_employees')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Failed to load admin employees');
      return;
    }

    setEmployees(data || []);
    setLoading(false);
  };

  const handleApprove = async (userId: string) => {
    setActionLoading(true);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error('Not authenticated');
      setActionLoading(false);
      return;
    }

    const response = await supabase.functions.invoke('owner-actions', {
      body: {
        action: 'approve_admin',
        user_id: userId
      }
    });

    if (response.error) {
      toast.error('Failed to approve admin');
    } else {
      toast.success('Admin approved');
      fetchEmployees();
    }
    
    setActionLoading(false);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Admin Employees</h1>
          <p className="text-muted-foreground">Manage admin staff and approvals</p>
        </div>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" />
          Add Admin Employee
        </Button>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>KYC Status</TableHead>
              <TableHead>Enabled</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">Loading...</TableCell>
              </TableRow>
            ) : employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">No admin employees</TableCell>
              </TableRow>
            ) : (
              employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell className="font-medium">{employee.full_name}</TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={
                        employee.kyc_status === 'approved' ? 'default' : 
                        employee.kyc_status === 'rejected' ? 'destructive' : 
                        'outline'
                      }
                    >
                      {employee.kyc_status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={employee.is_enabled ? 'default' : 'secondary'}>
                      {employee.is_enabled ? 'Yes' : 'No'}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(employee.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {employee.kyc_status === 'pending' && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleApprove(employee.user_id)}
                          disabled={actionLoading}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionLoading}
                      >
                        Edit
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
