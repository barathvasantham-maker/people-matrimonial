import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Heart, Trash2, User, MapPin, Briefcase } from 'lucide-react';

interface Shortlist {
  id: string;
  profile_id: string;
  created_at: string;
  profiles?: any;
}

const Shortlists = () => {
  const { user } = useAuth();
  const [shortlists, setShortlists] = useState<Shortlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [motherTongues, setMotherTongues] = useState<any[]>([]);

  useEffect(() => {
    fetchMotherTongues();
    if (user) {
      fetchShortlists();
    }
  }, [user]);

  const fetchMotherTongues = async () => {
    const { data } = await supabase
      .from('mother_tongue_master')
      .select('*')
      .eq('is_active', true);
    if (data) setMotherTongues(data);
  };

  const fetchShortlists = async () => {
    setLoading(true);
    
    const { data, error } = await supabase
      .from('shortlists')
      .select(`
        *,
        profiles:profile_id (*)
      `)
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setShortlists(data);
    }
    
    setLoading(false);
  };

  const handleRemove = async (shortlistId: string) => {
    const { error } = await supabase
      .from('shortlists')
      .delete()
      .eq('id', shortlistId);

    if (!error) {
      toast.success('Removed from shortlist');
      fetchShortlists();
    } else {
      toast.error('Failed to remove');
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading shortlists...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Heart className="h-8 w-8 text-secondary fill-secondary" />
          My Shortlists
        </h1>
        <p className="text-muted-foreground">
          {shortlists.length} profile{shortlists.length !== 1 ? 's' : ''} saved
        </p>
      </div>

      {shortlists.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No shortlisted profiles yet</h3>
            <p className="text-muted-foreground mb-6">
              Start browsing profiles and add them to your shortlist
            </p>
            <Link to="/search">
              <Button className="gradient-cta">Browse Profiles</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {shortlists.map((shortlist) => {
            const profile = shortlist.profiles;
            
            return (
              <Card key={shortlist.id} className="group hover:shadow-xl transition-all overflow-hidden">
                <Link to={`/profile/${profile?.id}`}>
                  <div className="aspect-[3/4] bg-muted relative overflow-hidden">
                    {profile?.photos?.[0] ? (
                      <img 
                        src={profile.photos[0]} 
                        alt="Profile" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    
                    <button 
                      className="absolute top-3 right-3 p-2.5 bg-white/90 hover:bg-white rounded-full shadow-lg z-10"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemove(shortlist.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </div>
                </Link>
                
                <CardContent className="p-4 space-y-2">
                  <Link to={`/profile/${profile?.id}`}>
                    <div className="font-semibold text-lg">
                      {profile?.date_of_birth && `${calculateAge(profile.date_of_birth)} years`}
                    </div>
                    
                    {profile?.city && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{profile.city}, {profile.state}</span>
                      </div>
                    )}
                    
                    {profile?.profession && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Briefcase className="h-3.5 w-3.5" />
                        <span className="truncate">{profile.profession}</span>
                      </div>
                    )}
                    
                    {profile?.education && (
                      <p className="text-xs text-muted-foreground truncate mt-2">
                        {profile.education}
                      </p>
                    )}

                    {profile?.religion && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {profile.religion} {profile.caste && `• ${profile.caste}`}
                        {profile.mother_tongue_id && (() => {
                          const mt = motherTongues.find((m: any) => m.id === profile.mother_tongue_id);
                          return mt ? ` • ${mt.name}` : '';
                        })()}
                      </p>
                    )}
                  </Link>
                  
                  <Link to={`/profile/${profile?.id}`}>
                    <Button className="w-full mt-2" size="sm" variant="outline">
                      View Profile
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Shortlists;