import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Download, Filter } from 'lucide-react';
import { format } from 'date-fns';

interface Lead {
  id: string;
  buyer_user_id: string;
  profile_id: string;
  unlocked_at: string;
  price_minor_units: number;
  buyer_email?: string;
  profile_city?: string;
  profile_gender?: string;
}

const Leads = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    profileId: '',
    buyerName: '',
  });

  useEffect(() => {
    if (user) {
      fetchProfiles();
    }
  }, [user]);

  useEffect(() => {
    if (profiles.length > 0) {
      fetchLeads();
    }
  }, [profiles]);

  const fetchProfiles = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, city, gender, date_of_birth')
      .eq('managed_by_agent_id', user?.id);
    
    if (data) {
      setProfiles(data);
    }
  };

  const fetchLeads = async () => {
    if (profiles.length === 0) {
      setLoading(false);
      return;
    }

    const profileIds = profiles.map(p => p.id);

    let query = supabase
      .from('contact_unlocks')
      .select(`
        id,
        buyer_user_id,
        profile_id,
        unlocked_at,
        price_minor_units
      `)
      .eq('status', 'success')
      .in('profile_id', profileIds)
      .order('unlocked_at', { ascending: false });

    if (filters.startDate) {
      query = query.gte('unlocked_at', new Date(filters.startDate).toISOString());
    }
    if (filters.endDate) {
      query = query.lte('unlocked_at', new Date(filters.endDate).toISOString());
    }
    if (filters.profileId) {
      query = query.eq('profile_id', filters.profileId);
    }

    const { data, error } = await query;

    if (!error && data) {
      // Fetch buyer details
      const enrichedLeads = await Promise.all(
        data.map(async (lead) => {
          const { data: userData } = await supabase
            .from('users')
            .select('email')
            .eq('id', lead.buyer_user_id)
            .maybeSingle();

          const profile = profiles.find(p => p.id === lead.profile_id);

          return {
            ...lead,
            buyer_email: userData?.email,
            profile_city: profile?.city,
            profile_gender: profile?.gender,
          };
        })
      );

      setLeads(enrichedLeads);
    }
    setLoading(false);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Buyer Email', 'Profile', 'City', 'Amount'];
    const rows = leads.map(lead => [
      format(new Date(lead.unlocked_at), 'yyyy-MM-dd HH:mm'),
      lead.buyer_email || 'N/A',
      lead.profile_gender === 'male' ? 'Groom' : 'Bride',
      lead.profile_city || 'N/A',
      `₹${(lead.price_minor_units / 100).toFixed(2)}`,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    
    toast.success('CSV exported successfully');
  };

  const applyFilters = () => {
    fetchLeads();
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Leads</h1>
          <p className="text-muted-foreground">Track unlocks and buyer information</p>
        </div>
        <Button onClick={exportToCSV} disabled={leads.length === 0}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Start Date</label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">End Date</label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Profile</label>
              <Select value={filters.profileId} onValueChange={(value) => setFilters({ ...filters, profileId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All profiles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All profiles</SelectItem>
                  {profiles.map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.gender === 'male' ? 'Groom' : 'Bride'} - {p.city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={applyFilters} className="w-full">
                <Filter className="h-4 w-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Buyer Email</TableHead>
                <TableHead>Profile</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    No leads found. Leads will appear here when buyers unlock your profiles.
                  </TableCell>
                </TableRow>
              ) : (
                leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      {format(new Date(lead.unlocked_at), 'MMM d, yyyy HH:mm')}
                    </TableCell>
                    <TableCell>{lead.buyer_email || 'N/A'}</TableCell>
                    <TableCell>
                      {lead.profile_gender === 'male' ? 'Groom' : 'Bride'}
                    </TableCell>
                    <TableCell>{lead.profile_city || 'N/A'}</TableCell>
                    <TableCell className="font-medium">
                      ₹{(lead.price_minor_units / 100).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Leads;
