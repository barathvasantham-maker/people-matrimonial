import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Search as SearchIcon, Heart, ShieldCheck, MapPin, Briefcase, ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/LanguageContext';
import Logo from '@/components/Logo';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { toast } from 'sonner';
import { MultiSelectDropdown } from '@/components/search/MultiSelectDropdown';
interface Profile {
  id: string;
  gender: string;
  date_of_birth: string;
  height_cm: number | null;
  religion: string | null;
  caste: string | null;
  mother_tongue_id: string | null;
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
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');
  const { user } = useAuth();
  const { t } = useLanguage();

  // Quick Search filters
  const [quickFilters, setQuickFilters] = useState({
    minAge: '',
    maxAge: '',
    gender: '',
    religion: '',
    caste: '',
    country: '',
    state: '',
    withPhoto: false,
  });

  // Regular Search filters
  const [regularFilters, setRegularFilters] = useState({
    gender: '',
    minAge: '',
    maxAge: '',
    minHeight: '',
    maxHeight: '',
    maritalStatus: [] as string[],
    religion: [] as string[],
    caste: [] as string[],
    subcaste: [] as string[],
    motherTongue: [] as string[],
    education: [] as string[],
    occupation: [] as string[],
    country: [] as string[],
    state: [] as string[],
    district: [] as string[],
    withPhoto: false,
    withHoroscope: false,
  });

  // Advanced Search filters
  const [advancedFilters, setAdvancedFilters] = useState({
    ...regularFilters,
    diet: [] as string[],
    smoking: [] as string[],
    drinking: [] as string[],
    familyType: '',
    familyStatus: '',
    familyValues: '',
    rasi: [] as string[],
    nakshatra: [] as string[],
    dosham: [] as string[],
  });

  // Master data
  const [religions, setReligions] = useState<any[]>([]);
  const [castes, setCastes] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [educationLevels, setEducationLevels] = useState<any[]>([]);
  const [occupations, setOccupations] = useState<any[]>([]);
  const [rasis, setRasis] = useState<any[]>([]);
  const [nakshatras, setNakshatras] = useState<any[]>([]);
  const [doshams, setDoshams] = useState<any[]>([]);
  const [motherTongues, setMotherTongues] = useState<any[]>([]);
  useEffect(() => {
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    const [religionsRes, castesRes, countriesRes, statesRes, districtsRes, educationRes, occupationsRes, rasisRes, nakshatrasRes, doshamsRes, motherTonguesRes] = await Promise.all([
      supabase.from('religions_new').select('*').eq('is_active', true),
      supabase.from('castes').select('*').eq('is_active', true),
      supabase.from('countries_new').select('*').eq('is_active', true),
      supabase.from('states').select('*').eq('is_active', true),
      supabase.from('districts').select('*').eq('is_active', true),
      supabase.from('education_levels').select('*').eq('is_active', true),
      supabase.from('occupations').select('*').eq('is_active', true),
      supabase.from('rasis_new').select('*').eq('is_active', true),
      supabase.from('nakshatras_new').select('*').eq('is_active', true),
      supabase.from('dosham_master').select('*').eq('is_active', true),
      supabase.from('mother_tongue_master').select('*').eq('is_active', true),
    ]);

    if (religionsRes.data) setReligions(religionsRes.data);
    if (castesRes.data) setCastes(castesRes.data);
    if (countriesRes.data) setCountries(countriesRes.data);
    if (statesRes.data) setStates(statesRes.data);
    if (districtsRes.data) setDistricts(districtsRes.data);
    if (educationRes.data) setEducationLevels(educationRes.data);
    if (occupationsRes.data) setOccupations(occupationsRes.data);
    if (rasisRes.data) setRasis(rasisRes.data);
    if (nakshatrasRes.data) setNakshatras(nakshatrasRes.data);
    if (doshamsRes.data) setDoshams(doshamsRes.data);
    if (motherTonguesRes.data) setMotherTongues(motherTonguesRes.data);
  };
  const fetchProfiles = async (filters: any) => {
    setLoading(true);
    
    let q = supabase
      .from('profiles')
      .select('*')
      .eq('status', 'active');

    // Gender filter
    if (filters.gender) {
      q = q.eq('gender', filters.gender);
    }

    // Age range
    if (filters.minAge || filters.maxAge) {
      const today = new Date();
      if (filters.maxAge) {
        const minDob = new Date(today.getFullYear() - parseInt(filters.maxAge), today.getMonth(), today.getDate());
        q = q.gte('date_of_birth', minDob.toISOString().split('T')[0]);
      }
      if (filters.minAge) {
        const maxDob = new Date(today.getFullYear() - parseInt(filters.minAge), today.getMonth(), today.getDate());
        q = q.lte('date_of_birth', maxDob.toISOString().split('T')[0]);
      }
    }

    // Height range
    if (filters.minHeight) {
      q = q.gte('height_cm', parseInt(filters.minHeight));
    }
    if (filters.maxHeight) {
      q = q.lte('height_cm', parseInt(filters.maxHeight));
    }

    // Array filters
    if (filters.maritalStatus?.length > 0) {
      q = (q as any).in('marital_status', filters.maritalStatus);
    }
    if (filters.religion?.length > 0) {
      q = (q as any).in('religion_id', filters.religion);
    }
    if (filters.caste?.length > 0) {
      q = (q as any).in('caste_id', filters.caste);
    }
    if (filters.subcaste?.length > 0) {
      q = (q as any).in('sub_caste_id', filters.subcaste);
    }
    if (filters.education?.length > 0) {
      q = (q as any).in('education_id', filters.education);
    }
    if (filters.occupation?.length > 0) {
      q = (q as any).in('occupation_id', filters.occupation);
    }
    if (filters.country?.length > 0) {
      q = (q as any).in('country_id', filters.country);
    }
    if (filters.state?.length > 0) {
      q = (q as any).in('state_id', filters.state);
    }
    if (filters.district?.length > 0) {
      q = (q as any).in('district_id', filters.district);
    }

    // Mother Tongue filter
    if (filters.motherTongue?.length > 0) {
      q = (q as any).in('mother_tongue_id', filters.motherTongue);
    }

    // Lifestyle filters
    if (filters.diet?.length > 0) {
      q = (q as any).in('food_preference', filters.diet);
    }
    if (filters.smoking?.length > 0) {
      q = (q as any).in('smoking_habit', filters.smoking);
    }
    if (filters.drinking?.length > 0) {
      q = (q as any).in('drinking_habit', filters.drinking);
    }

    // Hindu-specific filters
    if (filters.rasi?.length > 0) {
      q = (q as any).in('rasi_id', filters.rasi);
    }
    if (filters.nakshatra?.length > 0) {
      q = (q as any).in('nakshatra_id', filters.nakshatra);
    }
    if (filters.dosham?.length > 0) {
      q = (q as any).in('dosham_id', filters.dosham);
    }

    // Photo filter
    if (filters.withPhoto) {
      q = q.not('photos', 'is', null).gt('photos', '{}');
    }

    // Horoscope filter
    if (filters.withHoroscope) {
      q = q.not('horoscope_data', 'is', null);
    }

    // Sorting
    if (sortBy === 'newest') {
      q = q.order('created_at', { ascending: false });
    } else if (sortBy === 'active') {
      q = q.order('updated_at', { ascending: false });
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

  const handleQuickSearch = () => {
    fetchProfiles(quickFilters);
  };

  const handleRegularSearch = () => {
    fetchProfiles(regularFilters);
  };

  const handleAdvancedSearch = () => {
    fetchProfiles(advancedFilters);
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
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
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
            {user ? (
              <Link to="/dashboard">
                <Button variant="outline">{t.buttons.dashboard}</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth/signin">
                  <Button variant="ghost">{t.buttons.signIn}</Button>
                </Link>
                <Link to="/register">
                  <Button className="gradient-cta hover:opacity-90">{t.buttons.signUp}</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Find Your Perfect Match</h1>
          <p className="text-muted-foreground">Search profiles using our advanced filters</p>
        </div>

        {/* Tabs for Search Types */}
        <Tabs defaultValue="quick" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3">
            <TabsTrigger value="quick">Quick Search</TabsTrigger>
            <TabsTrigger value="regular">Regular Search</TabsTrigger>
            <TabsTrigger value="advanced">Advanced Search</TabsTrigger>
          </TabsList>

          {/* Quick Search Tab */}
          <TabsContent value="quick" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Age Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={quickFilters.minAge}
                        onChange={(e) => setQuickFilters({ ...quickFilters, minAge: e.target.value })}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={quickFilters.maxAge}
                        onChange={(e) => setQuickFilters({ ...quickFilters, maxAge: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={quickFilters.gender} onValueChange={(value) => setQuickFilters({ ...quickFilters, gender: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Religion</Label>
                    <Select value={quickFilters.religion} onValueChange={(value) => setQuickFilters({ ...quickFilters, religion: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select religion" />
                      </SelectTrigger>
                      <SelectContent>
                        {religions.map((r) => (
                          <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Caste</Label>
                    <Select value={quickFilters.caste} onValueChange={(value) => setQuickFilters({ ...quickFilters, caste: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select caste" />
                      </SelectTrigger>
                      <SelectContent>
                        {castes.map((c) => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Country</Label>
                    <Select value={quickFilters.country} onValueChange={(value) => setQuickFilters({ ...quickFilters, country: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((c) => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>State</Label>
                    <Select value={quickFilters.state} onValueChange={(value) => setQuickFilters({ ...quickFilters, state: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map((s) => (
                          <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-4 flex items-center space-x-2">
                  <Checkbox
                    id="quick-photo"
                    checked={quickFilters.withPhoto}
                    onCheckedChange={(checked) => setQuickFilters({ ...quickFilters, withPhoto: checked as boolean })}
                  />
                  <Label htmlFor="quick-photo" className="cursor-pointer">With Photo Only</Label>
                </div>

                <div className="mt-6">
                  <Button onClick={handleQuickSearch} className="w-full gradient-cta">
                    <SearchIcon className="mr-2 h-4 w-4" />
                    Search Profiles
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Regular Search Tab */}
          <TabsContent value="regular" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={regularFilters.gender} onValueChange={(value) => setRegularFilters({ ...regularFilters, gender: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Age Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={regularFilters.minAge}
                        onChange={(e) => setRegularFilters({ ...regularFilters, minAge: e.target.value })}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={regularFilters.maxAge}
                        onChange={(e) => setRegularFilters({ ...regularFilters, maxAge: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Height Range (cm)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={regularFilters.minHeight}
                        onChange={(e) => setRegularFilters({ ...regularFilters, minHeight: e.target.value })}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={regularFilters.maxHeight}
                        onChange={(e) => setRegularFilters({ ...regularFilters, maxHeight: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Marital Status</Label>
                    <MultiSelectDropdown
                      options={[
                        { id: 'never_married', name: 'Never Married' },
                        { id: 'divorced', name: 'Divorced' },
                        { id: 'widowed', name: 'Widowed' },
                        { id: 'separated', name: 'Separated' },
                      ]}
                      selectedIds={regularFilters.maritalStatus}
                      onChange={(values) => setRegularFilters({ ...regularFilters, maritalStatus: values })}
                      placeholder="Select marital status"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Religion</Label>
                    <MultiSelectDropdown
                      options={religions}
                      selectedIds={regularFilters.religion}
                      onChange={(values) => setRegularFilters({ ...regularFilters, religion: values })}
                      placeholder="Select religion"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Caste</Label>
                    <MultiSelectDropdown
                      options={castes}
                      selectedIds={regularFilters.caste}
                      onChange={(values) => setRegularFilters({ ...regularFilters, caste: values })}
                      placeholder="Select caste"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Mother Tongue</Label>
                    <MultiSelectDropdown
                      options={motherTongues}
                      selectedIds={regularFilters.motherTongue}
                      onChange={(values) => setRegularFilters({ ...regularFilters, motherTongue: values })}
                      placeholder="Select mother tongue"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Education</Label>
                    <MultiSelectDropdown
                      options={educationLevels}
                      selectedIds={regularFilters.education}
                      onChange={(values) => setRegularFilters({ ...regularFilters, education: values })}
                      placeholder="Select education"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Occupation</Label>
                    <MultiSelectDropdown
                      options={occupations}
                      selectedIds={regularFilters.occupation}
                      onChange={(values) => setRegularFilters({ ...regularFilters, occupation: values })}
                      placeholder="Select occupation"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Country</Label>
                    <MultiSelectDropdown
                      options={countries}
                      selectedIds={regularFilters.country}
                      onChange={(values) => setRegularFilters({ ...regularFilters, country: values })}
                      placeholder="Select country"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>State</Label>
                    <MultiSelectDropdown
                      options={states}
                      selectedIds={regularFilters.state}
                      onChange={(values) => setRegularFilters({ ...regularFilters, state: values })}
                      placeholder="Select state"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>District</Label>
                    <MultiSelectDropdown
                      options={districts}
                      selectedIds={regularFilters.district}
                      onChange={(values) => setRegularFilters({ ...regularFilters, district: values })}
                      placeholder="Select district"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="regular-photo"
                      checked={regularFilters.withPhoto}
                      onCheckedChange={(checked) => setRegularFilters({ ...regularFilters, withPhoto: checked as boolean })}
                    />
                    <Label htmlFor="regular-photo" className="cursor-pointer">With Photo Only</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="regular-horoscope"
                      checked={regularFilters.withHoroscope}
                      onCheckedChange={(checked) => setRegularFilters({ ...regularFilters, withHoroscope: checked as boolean })}
                    />
                    <Label htmlFor="regular-horoscope" className="cursor-pointer">With Horoscope</Label>
                  </div>
                </div>

                <div className="mt-6">
                  <Button onClick={handleRegularSearch} className="w-full gradient-cta">
                    <SearchIcon className="mr-2 h-4 w-4" />
                    Search Profiles
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advanced Search Tab */}
          <TabsContent value="advanced" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  {/* Include all regular filters */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Basic Filters</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Gender</Label>
                        <Select value={advancedFilters.gender} onValueChange={(value) => setAdvancedFilters({ ...advancedFilters, gender: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Age Range</Label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Min"
                            value={advancedFilters.minAge}
                            onChange={(e) => setAdvancedFilters({ ...advancedFilters, minAge: e.target.value })}
                          />
                          <Input
                            type="number"
                            placeholder="Max"
                            value={advancedFilters.maxAge}
                            onChange={(e) => setAdvancedFilters({ ...advancedFilters, maxAge: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Height Range (cm)</Label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Min"
                            value={advancedFilters.minHeight}
                            onChange={(e) => setAdvancedFilters({ ...advancedFilters, minHeight: e.target.value })}
                          />
                          <Input
                            type="number"
                            placeholder="Max"
                            value={advancedFilters.maxHeight}
                            onChange={(e) => setAdvancedFilters({ ...advancedFilters, maxHeight: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Marital Status</Label>
                        <MultiSelectDropdown
                          options={[
                            { id: 'never_married', name: 'Never Married' },
                            { id: 'divorced', name: 'Divorced' },
                            { id: 'widowed', name: 'Widowed' },
                            { id: 'separated', name: 'Separated' },
                          ]}
                          selectedIds={advancedFilters.maritalStatus}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, maritalStatus: values })}
                          placeholder="Select marital status"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Religion</Label>
                        <MultiSelectDropdown
                          options={religions}
                          selectedIds={advancedFilters.religion}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, religion: values })}
                          placeholder="Select religion"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Education</Label>
                        <MultiSelectDropdown
                          options={educationLevels}
                          selectedIds={advancedFilters.education}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, education: values })}
                          placeholder="Select education"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Lifestyle Filters */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <SlidersHorizontal className="h-5 w-5" />
                      Lifestyle Preferences
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Diet</Label>
                        <MultiSelectDropdown
                          options={[
                            { id: 'vegetarian', name: 'Vegetarian' },
                            { id: 'non_vegetarian', name: 'Non-Vegetarian' },
                            { id: 'eggetarian', name: 'Eggetarian' },
                            { id: 'vegan', name: 'Vegan' },
                          ]}
                          selectedIds={advancedFilters.diet}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, diet: values })}
                          placeholder="Select diet"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Smoking</Label>
                        <MultiSelectDropdown
                          options={[
                            { id: 'none', name: 'No' },
                            { id: 'occasionally', name: 'Occasionally' },
                            { id: 'yes', name: 'Yes' },
                          ]}
                          selectedIds={advancedFilters.smoking}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, smoking: values })}
                          placeholder="Select smoking"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Drinking</Label>
                        <MultiSelectDropdown
                          options={[
                            { id: 'none', name: 'No' },
                            { id: 'socially', name: 'Socially' },
                            { id: 'yes', name: 'Yes' },
                          ]}
                          selectedIds={advancedFilters.drinking}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, drinking: values })}
                          placeholder="Select drinking"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Astrological Filters (for Hindus) */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Astrological Details (Hindu)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Rasi</Label>
                        <MultiSelectDropdown
                          options={rasis}
                          selectedIds={advancedFilters.rasi}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, rasi: values })}
                          placeholder="Select rasi"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Nakshatra</Label>
                        <MultiSelectDropdown
                          options={nakshatras}
                          selectedIds={advancedFilters.nakshatra}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, nakshatra: values })}
                          placeholder="Select nakshatra"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Dosham</Label>
                        <MultiSelectDropdown
                          options={doshams}
                          selectedIds={advancedFilters.dosham}
                          onChange={(values) => setAdvancedFilters({ ...advancedFilters, dosham: values })}
                          placeholder="Select dosham"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="advanced-photo"
                        checked={advancedFilters.withPhoto}
                        onCheckedChange={(checked) => setAdvancedFilters({ ...advancedFilters, withPhoto: checked as boolean })}
                      />
                      <Label htmlFor="advanced-photo" className="cursor-pointer">With Photo Only</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="advanced-horoscope"
                        checked={advancedFilters.withHoroscope}
                        onCheckedChange={(checked) => setAdvancedFilters({ ...advancedFilters, withHoroscope: checked as boolean })}
                      />
                      <Label htmlFor="advanced-horoscope" className="cursor-pointer">With Horoscope</Label>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Button onClick={handleAdvancedSearch} className="w-full gradient-cta">
                      <SearchIcon className="mr-2 h-4 w-4" />
                      Search Profiles
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Sort and Results */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {loading ? (
                'Searching...'
              ) : (
                <>Found <span className="font-semibold text-foreground">{profiles.length} profiles</span></>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Label>Sort by:</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="active">Recently Active</SelectItem>
                  <SelectItem value="match">Best Match</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="animate-pulse text-lg text-muted-foreground">Discovering profiles...</div>
            </div>
          ) : profiles.length === 0 ? (
            <div className="text-center py-20">
              <div className="max-w-md mx-auto space-y-4">
                <SearchIcon className="h-16 w-16 text-muted-foreground mx-auto" />
                <p className="text-lg text-muted-foreground">No profiles found. Try adjusting your filters.</p>
              </div>
            </div>
          ) : (
            <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {profiles.map((profile) => (
                <Link key={profile.id} to={`/profile/${profile.id}`}>
                  <Card className="hover:shadow-2xl transition-all duration-300 cursor-pointer h-full overflow-hidden border-2 border-transparent hover:border-secondary/50 group">
                    <div className="aspect-[3/4] bg-gradient-to-br from-muted to-muted/50 relative overflow-hidden">
                      {profile.photos && profile.photos.length > 0 ? (
                        <img
                          src={profile.photos[0]}
                          alt="Profile"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <SearchIcon className="h-12 w-12" />
                        </div>
                      )}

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
                            <span>
                              {profile.city}, {profile.state}
                            </span>
                          </div>
                        )}
                        {profile.profession && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Briefcase className="h-4 w-4 text-secondary" />
                            <span className="truncate">{profile.profession}</span>
                          </div>
                        )}
                      </div>

                      {profile.education && <p className="text-sm text-muted-foreground truncate">{profile.education}</p>}

                      {profile.religion && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground">
                            {profile.religion} {profile.caste && `• ${profile.caste}`}
                            {profile.mother_tongue_id && (() => {
                              const mt = motherTongues.find(m => m.id === profile.mother_tongue_id);
                              return mt ? ` • ${mt.name}` : '';
                            })()}
                          </p>
                        </div>
                      )}

                      <div className="flex gap-2 mt-3">
                        <Button className="flex-1 gradient-cta hover:opacity-90 shadow-md" size="sm" onClick={(e) => e.stopPropagation()}>
                          View Profile
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!user) {
                              toast.error('Please sign in');
                              navigate('/auth/signin');
                              return;
                            }
                            toast.success('Interest sent!');
                          }}
                        >
                          Send Interest
                        </Button>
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
    </div>
  );
};
export default Search;