import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Search as SearchIcon, Filter, Heart } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Profile {
  id: string;
  gender: string;
  date_of_birth: string;
  height_cm: number | null;
  religion: string | null;
  caste: string | null;
  education: string | null;
  profession: string | null;
  city: string | null;
  state: string | null;
  country: string;
  about: string | null;
  photos: string[];
}

const Search = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchProfiles();
  }, [searchParams]);

  const fetchProfiles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'active')
      .limit(20);

    if (!error && data) {
      setProfiles(data);
    }
    setLoading(false);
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement search logic
    fetchProfiles();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            SaathMatch
          </Link>
          <nav className="flex items-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <Button variant="outline">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth/signin">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link to="/auth/signup">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2 max-w-2xl mx-auto">
            <Input
              placeholder="Search by city, profession, religion..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1"
            />
            <Button type="submit">
              <SearchIcon className="h-4 w-4 mr-2" />
              Search
            </Button>
            <Button type="button" variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-pulse text-lg">Loading profiles...</div>
          </div>
        ) : profiles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No profiles found. Try adjusting your search.</p>
          </div>
        ) : (
          <>
            <div className="mb-6 text-sm text-muted-foreground">
              Found {profiles.length} profiles
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {profiles.map((profile) => (
                <Link key={profile.id} to={`/profile/${profile.id}`}>
                  <Card className="hover:shadow-lg transition-all cursor-pointer h-full">
                    <div className="aspect-[3/4] bg-muted relative overflow-hidden">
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
                      <button
                        className="absolute top-4 right-4 p-2 bg-background/90 rounded-full hover:bg-background transition-colors"
                        onClick={(e) => {
                          e.preventDefault();
                          // Handle shortlist
                        }}
                      >
                        <Heart className="h-5 w-5" />
                      </button>
                    </div>
                    <CardContent className="p-4">
                      <div className="font-semibold text-lg mb-2">
                        {calculateAge(profile.date_of_birth)} years • {profile.city || 'Location not specified'}
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        {profile.profession && <p>{profile.profession}</p>}
                        {profile.education && <p>{profile.education}</p>}
                        {profile.religion && <p>{profile.religion} {profile.caste && `• ${profile.caste}`}</p>}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Search;