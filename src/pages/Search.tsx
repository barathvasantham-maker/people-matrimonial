import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Search as SearchIcon, Filter, Heart, ShieldCheck, MapPin, Briefcase, ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/LanguageContext';
import Logo from '@/components/Logo';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { AdvancedFilters } from '@/components/search/AdvancedFilters';
import { toast } from 'sonner';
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
  const navigate = useNavigate();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<any>({});
  const { user } = useAuth();
  const { t } = useLanguage();
  useEffect(() => {
    fetchProfiles();
  }, [searchParams, appliedFilters]);
  const fetchProfiles = async () => {
    setLoading(true);
    
    let q = supabase
      .from('profiles_safe')
      .select('*')
      .eq('status', 'active');

    // Build match object for simple equality filters (non-array)
    const matchFilters: Record<string, any> = {};
    if (appliedFilters.gender) matchFilters.gender = appliedFilters.gender;
    if (appliedFilters.annual_income_range) matchFilters.annual_income_range = appliedFilters.annual_income_range;

    if (Object.keys(matchFilters).length > 0) {
      q = q.match(matchFilters);
    }

    // Handle array filters with 'in' operator (using type assertion to avoid deep instantiation)
    if (appliedFilters.maritalStatus?.length > 0) {
      q = (q as any).in('marital_status', appliedFilters.maritalStatus);
    }
    if (appliedFilters.children_status?.length > 0) {
      q = (q as any).in('children_status', appliedFilters.children_status);
    }
    if (appliedFilters.religion_id?.length > 0) {
      q = (q as any).in('religion_id', appliedFilters.religion_id);
    }
    if (appliedFilters.caste_id?.length > 0) {
      q = (q as any).in('caste_id', appliedFilters.caste_id);
    }
    if (appliedFilters.sub_caste_id?.length > 0) {
      q = (q as any).in('sub_caste_id', appliedFilters.sub_caste_id);
    }
    if (appliedFilters.country_id?.length > 0) {
      q = (q as any).in('country_id', appliedFilters.country_id);
    }
    if (appliedFilters.state_id?.length > 0) {
      q = (q as any).in('state_id', appliedFilters.state_id);
    }
    if (appliedFilters.district_id?.length > 0) {
      q = (q as any).in('district_id', appliedFilters.district_id);
    }
    if (appliedFilters.local_body_id?.length > 0) {
      q = (q as any).in('local_body_id', appliedFilters.local_body_id);
    }
    if (appliedFilters.rasi_id?.length > 0) {
      q = (q as any).in('rasi_id', appliedFilters.rasi_id);
    }
    if (appliedFilters.nakshatra_id?.length > 0) {
      q = (q as any).in('nakshatra_id', appliedFilters.nakshatra_id);
    }
    if (appliedFilters.education_id?.length > 0) {
      q = (q as any).in('education_id', appliedFilters.education_id);
    }
    if (appliedFilters.occupation_id?.length > 0) {
      q = (q as any).in('occupation_id', appliedFilters.occupation_id);
    }

    // Age range filters
    if (appliedFilters.minAge || appliedFilters.maxAge) {
      const today = new Date();
      if (appliedFilters.maxAge) {
        const minDob = new Date(today.getFullYear() - appliedFilters.maxAge, today.getMonth(), today.getDate());
        q = q.gte('date_of_birth', minDob.toISOString().split('T')[0]);
      }
      if (appliedFilters.minAge) {
        const maxDob = new Date(today.getFullYear() - appliedFilters.minAge, today.getMonth(), today.getDate());
        q = q.lte('date_of_birth', maxDob.toISOString().split('T')[0]);
      }
    }
    
    // Height range filters
    if (appliedFilters.minHeight) {
      q = q.gte('height_cm', appliedFilters.minHeight);
    }
    if (appliedFilters.maxHeight) {
      q = q.lte('height_cm', appliedFilters.maxHeight);
    }
    
    // Text search
    if (query) {
      q = q.or(`city.ilike.%${query}%,profession.ilike.%${query}%,religion.ilike.%${query}%`);
    }
    
    q = q.limit(50);

    const { data, error } = await q;
    
    if (!error && data) {
      setProfiles(data);
    } else if (error) {
      toast.error('Failed to fetch profiles');
    }
    setLoading(false);
  };
  const calculateAge = (dob: string) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || m === 0 && today.getDate() < birthDate.getDate()) {
      age--;
    }
    return age;
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement search logic
    fetchProfiles();
  };
  return <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Logo to="/" />
          </div>
          <nav className="flex items-center gap-4">
            <LanguageSwitcher />
            {user ? <Link to="/dashboard">
                <Button variant="outline">{t.buttons.dashboard}</Button>
              </Link> : <>
                <Link to="/auth/signin">
                  <Button variant="ghost">{t.buttons.signIn}</Button>
                </Link>
                <Link to="/auth/signup">
                  <Button className="gradient-cta hover:opacity-90">{t.buttons.signUp}</Button>
                </Link>
              </>}
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2 max-w-3xl mx-auto">
            <Input 
              placeholder="Search by city, profession, religion..." 
              value={query} 
              onChange={e => setQuery(e.target.value)} 
              className="flex-1 h-12 shadow-md bg-card" 
            />
            <Button type="submit" size="lg" className="gradient-cta hover:opacity-90">
              <SearchIcon className="h-5 w-5 mr-2" />
              {t.buttons.search}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              size="lg" 
              className="border-2"
              onClick={() => setShowFilters(true)}
            >
              <Filter className="h-5 w-5 mr-2" />
              Filters
              {Object.keys(appliedFilters).length > 0 && (
                <span className="ml-2 bg-secondary text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                  {Object.keys(appliedFilters).length}
                </span>
              )}
            </Button>
          </div>
        </form>

        {/* Results */}
        {loading ? <div className="text-center py-20">
            <div className="animate-pulse text-lg text-muted-foreground">Discovering profiles...</div>
          </div> : profiles.length === 0 ? <div className="text-center py-20">
            <div className="max-w-md mx-auto space-y-4">
              <SearchIcon className="h-16 w-16 text-muted-foreground mx-auto" />
              <p className="text-lg text-muted-foreground">No profiles found. Try adjusting your search.</p>
            </div>
          </div> : <>
            <div className="mb-6 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Found <span className="font-semibold text-foreground">{profiles.length} profiles</span>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {profiles.map(profile => <Link key={profile.id} to={`/profile/${profile.id}`}>
                  <Card className="hover:shadow-2xl transition-all duration-300 cursor-pointer h-full overflow-hidden border-2 border-transparent hover:border-secondary/50 group">
                    <div className="aspect-[3/4] bg-gradient-to-br from-muted to-muted/50 relative overflow-hidden">
                      {profile.photos && profile.photos.length > 0 ? <img 
                          src={profile.photos[0]} 
                          alt="Profile" 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                        /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <SearchIcon className="h-12 w-12" />
                        </div>}
                      
                      {/* Verified Badge */}
                      <div className="absolute top-3 left-3 bg-secondary/90 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 backdrop-blur-sm">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </div>

                       {/* Shortlist Button */}
                      <button 
                        className="absolute top-3 right-3 p-2.5 bg-white/90 hover:bg-white rounded-full hover:scale-110 transition-all shadow-lg" 
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          
                          if (!user) {
                            toast.error('Please sign in to shortlist');
                            navigate('/auth/signin');
                            return;
                          }
                          
                          const { error } = await supabase
                            .from('shortlists')
                            .insert({ user_id: user.id, profile_id: profile.id });
                          
                          if (!error) {
                            toast.success('Added to shortlist');
                          } else if (error.code === '23505') {
                            toast.info('Already in shortlist');
                          } else {
                            toast.error('Failed to add to shortlist');
                          }
                        }}
                      >
                        <Heart className="h-5 w-5 text-secondary" />
                      </button>

                      {/* Gradient Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent"></div>
                    </div>
                    
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-lg text-foreground">
                          {calculateAge(profile.date_of_birth)} years
                        </div>
                        <div className="text-xs text-muted-foreground font-medium">
                          ID: {profile.id.slice(0, 8)}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {profile.city && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 text-secondary" />
                            <span>{profile.city}, {profile.state}</span>
                          </div>
                        )}
                        {profile.profession && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Briefcase className="h-4 w-4 text-secondary" />
                            <span className="truncate">{profile.profession}</span>
                          </div>
                        )}
                      </div>

                      {profile.education && (
                        <p className="text-sm text-muted-foreground truncate">{profile.education}</p>
                      )}
                      
                      {profile.religion && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground">
                            {profile.religion} {profile.caste && `• ${profile.caste}`}
                          </p>
                        </div>
                      )}

                      <Button 
                        className="w-full mt-2 gradient-cta hover:opacity-90 shadow-md" 
                        size="sm"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View Profile
                      </Button>
                    </CardContent>
                  </Card>
                </Link>)}
            </div>
          </>}
      </div>

      {/* Filters Sheet */}
      <Sheet open={showFilters} onOpenChange={setShowFilters}>
        <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
          <h2 className="sr-only" id="filters-title">Advanced Filters</h2>
          <AdvancedFilters
            onApply={(filters) => {
              setAppliedFilters(filters);
              fetchProfiles();
            }}
            onClose={() => setShowFilters(false)}
          />
        </SheetContent>
      </Sheet>
    </div>;
};
export default Search;