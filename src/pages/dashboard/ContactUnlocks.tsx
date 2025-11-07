import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ArrowLeft, LogOut, Heart, Mail, Phone, Search } from 'lucide-react';
import { toast } from 'sonner';

interface UnlockedProfile {
  id: string;
  profile_id: string;
  unlocked_at: string;
  profile?: {
    id: string;
    gender: string;
    date_of_birth: string;
    city: string;
    state: string;
    education: string;
    profession: string;
    photos: string[];
    contact_phone?: string;
    contact_email?: string;
    contact_whatsapp?: string;
  };
}

interface SuggestedProfile {
  id: string;
  gender: string;
  date_of_birth: string;
  city: string;
  state: string;
  education: string;
  profession: string;
  photos: string[];
}

const ContactUnlocks = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [unlocks, setUnlocks] = useState<UnlockedProfile[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestedProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth/signin');
      return;
    }
    fetchUnlocks();
  }, [user]);

  const fetchUnlocks = async () => {
    if (!user) return;

    try {
      // Fetch unlocked contacts
      const { data: unlocksData, error: unlocksError } = await supabase
        .from('contact_unlocks')
        .select(`
          id,
          profile_id,
          unlocked_at,
          profiles:profile_id (
            id,
            gender,
            date_of_birth,
            city,
            state,
            education,
            profession,
            photos,
            contact_phone,
            contact_email,
            contact_whatsapp
          )
        `)
        .eq('buyer_user_id', user.id)
        .eq('status', 'success')
        .order('unlocked_at', { ascending: false });

      if (unlocksError) throw unlocksError;

      const formattedUnlocks = (unlocksData || []).map((u: any) => ({
        id: u.id,
        profile_id: u.profile_id,
        unlocked_at: u.unlocked_at,
        profile: u.profiles
      }));

      setUnlocks(formattedUnlocks);

      // If no unlocks, fetch suggestions
      if (formattedUnlocks.length === 0) {
        await fetchSuggestions();
      }
    } catch (error: any) {
      console.error('Error fetching unlocks:', error);
      toast.error(error.message || 'Failed to load unlocks');
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestions = async () => {
    try {
      // Fetch user's profile to get gender
      const { data: myProfile } = await supabase
        .from('profiles')
        .select('gender')
        .eq('owner_user_id', user?.id)
        .maybeSingle();

      if (!myProfile) return;

      // Fetch opposite gender active profiles
      const oppositeGender = myProfile.gender === 'male' ? 'female' : 'male';
      
      const { data: suggestedProfiles, error } = await supabase
        .from('profiles_safe')
        .select('id, gender, date_of_birth, city, state, education, profession, photos')
        .eq('status', 'active')
        .eq('gender', oppositeGender)
        .limit(6);

      if (error) throw error;

      setSuggestions(suggestedProfiles || []);
    } catch (error: any) {
      console.error('Error fetching suggestions:', error);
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
        <div className="animate-pulse text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Link to="/" className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              People Matrimony
            </Link>
          </div>
          <nav className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="outline" size="sm" onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Contact Unlocks</h1>
          <p className="text-muted-foreground">
            {unlocks.length > 0 
              ? `You have unlocked ${unlocks.length} profile${unlocks.length > 1 ? 's' : ''}`
              : 'View and manage profiles you have unlocked'}
          </p>
        </div>

        {unlocks.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {unlocks.map((unlock) => (
              <Card key={unlock.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="aspect-[3/4] bg-muted rounded-lg overflow-hidden mb-3">
                    {unlock.profile?.photos && unlock.profile.photos.length > 0 ? (
                      <img
                        src={unlock.profile.photos[0]}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        No photo
                      </div>
                    )}
                  </div>
                  <CardTitle className="text-lg">
                    {unlock.profile?.gender === 'male' ? 'Groom' : 'Bride'} Profile
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {unlock.profile?.date_of_birth && calculateAge(unlock.profile.date_of_birth)} years •{' '}
                    {unlock.profile?.city}, {unlock.profile?.state}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    {unlock.profile?.contact_phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-primary" />
                        <span>{unlock.profile.contact_phone}</span>
                      </div>
                    )}
                    {unlock.profile?.contact_email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-primary" />
                        <span className="truncate">{unlock.profile.contact_email}</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => navigate(`/profile/${unlock.profile_id}`)}
                    >
                      View Full Profile
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    Unlocked {new Date(unlock.unlocked_at).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-4">
                <Heart className="h-10 w-10 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold mb-2">No Contact Unlocks Yet</h2>
              <p className="text-muted-foreground mb-6">
                You haven't unlocked any profiles. Start exploring and connect with your perfect match!
              </p>
              <Button onClick={() => navigate('/search')} size="lg">
                <Search className="h-5 w-5 mr-2" />
                Search Profiles
              </Button>
            </div>

            {suggestions.length > 0 && (
              <div className="mt-12">
                <h3 className="text-xl font-semibold mb-6">Suggested Profiles for You</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {suggestions.map((profile) => (
                    <Card
                      key={profile.id}
                      className="hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => navigate(`/profile/${profile.id}`)}
                    >
                      <CardHeader className="pb-3">
                        <div className="aspect-[3/4] bg-muted rounded-lg overflow-hidden mb-3">
                          {profile.photos && profile.photos.length > 0 ? (
                            <img
                              src={profile.photos[0]}
                              alt="Profile"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                              No photo
                            </div>
                          )}
                        </div>
                        <CardTitle className="text-lg">
                          {profile.gender === 'male' ? 'Groom' : 'Bride'}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {calculateAge(profile.date_of_birth)} years • {profile.city}, {profile.state}
                        </p>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Education</span>
                            <span className="font-medium">{profile.education || 'Not specified'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Profession</span>
                            <span className="font-medium">{profile.profession || 'Not specified'}</span>
                          </div>
                        </div>
                        <Button variant="outline" className="w-full">
                          View Profile
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactUnlocks;
