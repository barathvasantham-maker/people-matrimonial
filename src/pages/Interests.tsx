import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Heart, Send, Clock, CheckCircle, XCircle, User } from 'lucide-react';

interface Interest {
  id: string;
  sender_user_id: string;
  receiver_profile_id: string;
  status: 'pending' | 'accepted' | 'declined';
  message: string | null;
  created_at: string;
  profiles?: any;
}

const Interests = () => {
  const { user } = useAuth();
  const [sentInterests, setSentInterests] = useState<Interest[]>([]);
  const [receivedInterests, setReceivedInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchInterests();
    }
  }, [user]);

  const fetchInterests = async () => {
    setLoading(true);
    
    // Fetch sent interests
    const { data: sent } = await supabase
      .from('interests')
      .select(`
        *,
        profiles:receiver_profile_id (*)
      `)
      .eq('sender_user_id', user?.id)
      .order('created_at', { ascending: false });

    if (sent) setSentInterests(sent);

    // Fetch received interests
    const { data: myProfiles } = await supabase
      .from('profiles')
      .select('id')
      .eq('owner_user_id', user?.id);

    if (myProfiles && myProfiles.length > 0) {
      const profileIds = myProfiles.map(p => p.id);
      
      const { data: received } = await supabase
        .from('interests')
        .select(`
          *,
          profiles:receiver_profile_id (*)
        `)
        .in('receiver_profile_id', profileIds)
        .order('created_at', { ascending: false });

      if (received) setReceivedInterests(received);
    }

    setLoading(false);
  };

  const handleResponse = async (interestId: string, status: 'accepted' | 'declined') => {
    const { error } = await supabase
      .from('interests')
      .update({ status, responded_at: new Date().toISOString() })
      .eq('id', interestId);

    if (!error) {
      toast.success(`Interest ${status}`);
      fetchInterests();
    } else {
      toast.error('Failed to update interest');
    }
  };

  const calculateAge = (dob: string) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const InterestCard = ({ interest, type }: { interest: Interest; type: 'sent' | 'received' }) => {
    const profile = interest.profiles;
    
    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
              {profile?.photos?.[0] ? (
                <img src={profile.photos[0]} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <Link to={`/profile/${profile?.id}`} className="font-semibold hover:underline">
                    {profile?.date_of_birth && `${calculateAge(profile.date_of_birth)} years`}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {profile?.city}, {profile?.state}
                  </p>
                </div>
                
                <Badge 
                  variant={
                    interest.status === 'pending' ? 'secondary' : 
                    interest.status === 'accepted' ? 'default' : 
                    'destructive'
                  }
                  className="flex items-center gap-1"
                >
                  {interest.status === 'pending' && <Clock className="h-3 w-3" />}
                  {interest.status === 'accepted' && <CheckCircle className="h-3 w-3" />}
                  {interest.status === 'declined' && <XCircle className="h-3 w-3" />}
                  {interest.status}
                </Badge>
              </div>

              {interest.message && (
                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                  "{interest.message}"
                </p>
              )}

              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  {new Date(interest.created_at).toLocaleDateString()}
                </p>
                
                {type === 'received' && interest.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleResponse(interest.id, 'declined')}
                    >
                      Decline
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => handleResponse(interest.id, 'accepted')}
                    >
                      Accept
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading interests...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Heart className="h-8 w-8 text-secondary" />
          Interests
        </h1>
        <p className="text-muted-foreground">Manage your sent and received interests</p>
      </div>

      <Tabs defaultValue="received" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="received" className="flex items-center gap-2">
            Received ({receivedInterests.length})
          </TabsTrigger>
          <TabsTrigger value="sent" className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            Sent ({sentInterests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="received" className="space-y-4">
          {receivedInterests.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No interests received yet</p>
              </CardContent>
            </Card>
          ) : (
            receivedInterests.map(interest => (
              <InterestCard key={interest.id} interest={interest} type="received" />
            ))
          )}
        </TabsContent>

        <TabsContent value="sent" className="space-y-4">
          {sentInterests.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Send className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No interests sent yet</p>
                <Link to="/search">
                  <Button className="mt-4">Browse Profiles</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            sentInterests.map(interest => (
              <InterestCard key={interest.id} interest={interest} type="sent" />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Interests;