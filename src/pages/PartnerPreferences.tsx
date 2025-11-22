import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { MultiSelectDropdown } from '@/components/search/MultiSelectDropdown';

const PartnerPreferences = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isHindu, setIsHindu] = useState(false);
  
  const [preferences, setPreferences] = useState({
    min_age: '',
    max_age: '',
    min_height: '',
    max_height: '',
    marital_statuses: [] as string[],
    religions: [] as string[],
    castes: [] as string[],
    mother_tongue_ids: [] as string[],
    education_levels: [] as string[],
    professions: [] as string[],
    countries: [] as string[],
    states: [] as string[],
    has_horoscope: false,
  });

  const [advancedPreferences, setAdvancedPreferences] = useState({
    diet: [] as string[],
    smoking: [] as string[],
    drinking: [] as string[],
    rasi: [] as string[],
    nakshatra: [] as string[],
    dosham: [] as string[],
  });

  // Master data
  const [religions, setReligions] = useState<any[]>([]);
  const [castes, setCastes] = useState<any[]>([]);
  const [motherTongues, setMotherTongues] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [educationLevels, setEducationLevels] = useState<any[]>([]);
  const [occupations, setOccupations] = useState<any[]>([]);
  const [rasis, setRasis] = useState<any[]>([]);
  const [nakshatras, setNakshatras] = useState<any[]>([]);
  const [doshams, setDoshams] = useState<any[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/auth/signin');
      return;
    }
    loadPreferences();
    fetchMasterData();
    checkUserReligion();
  }, [user]);

  const checkUserReligion = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('religion_id, religions_new(name)')
      .eq('owner_user_id', user.id)
      .single();
    
    if (data?.religions_new?.name?.toLowerCase() === 'hindu') {
      setIsHindu(true);
    }
  };

  const fetchMasterData = async () => {
    const [
      religionsRes,
      castesRes,
      motherTonguesRes,
      countriesRes,
      statesRes,
      educationRes,
      occupationsRes,
      rasisRes,
      nakshatrasRes,
      doshamsRes,
    ] = await Promise.all([
      supabase.from('religions_new').select('*').eq('is_active', true),
      supabase.from('castes').select('*').eq('is_active', true),
      supabase.from('mother_tongue_master').select('*').eq('is_active', true).order('name'),
      supabase.from('countries_new').select('*').eq('is_active', true),
      supabase.from('states').select('*').eq('is_active', true),
      supabase.from('education_levels').select('*').eq('is_active', true),
      supabase.from('occupations').select('*').eq('is_active', true),
      supabase.from('rasis_new').select('*').eq('is_active', true),
      supabase.from('nakshatras_new').select('*').eq('is_active', true),
      supabase.from('dosham_master').select('*').eq('is_active', true),
    ]);

    if (religionsRes.data) setReligions(religionsRes.data);
    if (castesRes.data) setCastes(castesRes.data);
    if (motherTonguesRes.data) setMotherTongues(motherTonguesRes.data);
    if (countriesRes.data) setCountries(countriesRes.data);
    if (statesRes.data) setStates(statesRes.data);
    if (educationRes.data) setEducationLevels(educationRes.data);
    if (occupationsRes.data) setOccupations(occupationsRes.data);
    if (rasisRes.data) setRasis(rasisRes.data);
    if (nakshatrasRes.data) setNakshatras(nakshatrasRes.data);
    if (doshamsRes.data) setDoshams(doshamsRes.data);
  };

  const loadPreferences = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      toast.error('Failed to load preferences');
      setLoading(false);
      return;
    }

    if (data) {
      setPreferences({
        min_age: data.min_age?.toString() || '',
        max_age: data.max_age?.toString() || '',
        min_height: data.min_height?.toString() || '',
        max_height: data.max_height?.toString() || '',
        marital_statuses: data.marital_statuses || [],
        religions: data.religions || [],
        castes: data.castes || [],
        mother_tongue_ids: data.mother_tongue_ids || [],
        education_levels: data.education_levels || [],
        professions: data.professions || [],
        countries: data.countries || [],
        states: data.states || [],
        has_horoscope: data.has_horoscope || false,
      });
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const updateData = {
        user_id: user!.id,
        min_age: preferences.min_age ? parseInt(preferences.min_age) : null,
        max_age: preferences.max_age ? parseInt(preferences.max_age) : null,
        min_height: preferences.min_height ? parseInt(preferences.min_height) : null,
        max_height: preferences.max_height ? parseInt(preferences.max_height) : null,
        marital_statuses: preferences.marital_statuses,
        religions: preferences.religions,
        castes: preferences.castes,
        mother_tongue_ids: preferences.mother_tongue_ids,
        education_levels: preferences.education_levels,
        professions: preferences.professions,
        countries: preferences.countries,
        states: preferences.states,
        has_horoscope: preferences.has_horoscope,
      };

      const { error } = await supabase
        .from('preferences')
        .upsert(updateData, { onConflict: 'user_id' });

      if (error) throw error;

      toast.success('Partner preferences saved successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error saving preferences:', error);
      toast.error(error.message || 'Failed to save preferences');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading preferences...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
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
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Partner Preferences</h1>
          <p className="text-muted-foreground mb-6">
            Define your preferences to get better matches
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Preferences */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Age Range</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={preferences.min_age}
                        onChange={(e) => setPreferences({ ...preferences, min_age: e.target.value })}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={preferences.max_age}
                        onChange={(e) => setPreferences({ ...preferences, max_age: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Height Range (cm)</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={preferences.min_height}
                        onChange={(e) => setPreferences({ ...preferences, min_height: e.target.value })}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={preferences.max_height}
                        onChange={(e) => setPreferences({ ...preferences, max_height: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <MultiSelectDropdown
                  label="Marital Status"
                  options={[
                    { id: 'unmarried', name: 'Unmarried' },
                    { id: 'divorced', name: 'Divorced' },
                    { id: 'widowed', name: 'Widowed' },
                    { id: 'awaiting_divorce', name: 'Awaiting Divorce' },
                  ]}
                  selectedIds={preferences.marital_statuses}
                  onChange={(values) => setPreferences({ ...preferences, marital_statuses: values })}
                />
              </CardContent>
            </Card>

            {/* Religion & Community */}
            <Card>
              <CardHeader>
                <CardTitle>Religion & Community</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <MultiSelectDropdown
                  label="Religion"
                  options={religions.map(r => ({ id: r.id, name: r.name }))}
                  selectedIds={preferences.religions}
                  onChange={(values) => setPreferences({ ...preferences, religions: values })}
                />

                <MultiSelectDropdown
                  label="Caste"
                  options={castes.map(c => ({ id: c.id, name: c.name }))}
                  selectedIds={preferences.castes}
                  onChange={(values) => setPreferences({ ...preferences, castes: values })}
                />

                <MultiSelectDropdown
                  label="Mother Tongue"
                  options={motherTongues.map(mt => ({ id: mt.id, name: mt.name }))}
                  selectedIds={preferences.mother_tongue_ids}
                  onChange={(values) => setPreferences({ ...preferences, mother_tongue_ids: values })}
                />
              </CardContent>
            </Card>

            {/* Education & Profession */}
            <Card>
              <CardHeader>
                <CardTitle>Education & Profession</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <MultiSelectDropdown
                  label="Education Level"
                  options={educationLevels.map(e => ({ id: e.id, name: e.name }))}
                  selectedIds={preferences.education_levels}
                  onChange={(values) => setPreferences({ ...preferences, education_levels: values })}
                />

                <MultiSelectDropdown
                  label="Occupation"
                  options={occupations.map(o => ({ id: o.id, name: o.name }))}
                  selectedIds={preferences.professions}
                  onChange={(values) => setPreferences({ ...preferences, professions: values })}
                />
              </CardContent>
            </Card>

            {/* Location Preferences */}
            <Card>
              <CardHeader>
                <CardTitle>Location Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <MultiSelectDropdown
                  label="Country"
                  options={countries.map(c => ({ id: c.id, name: c.name }))}
                  selectedIds={preferences.countries}
                  onChange={(values) => setPreferences({ ...preferences, countries: values })}
                />

                <MultiSelectDropdown
                  label="State"
                  options={states.map(s => ({ id: s.id, name: s.name }))}
                  selectedIds={preferences.states}
                  onChange={(values) => setPreferences({ ...preferences, states: values })}
                />
              </CardContent>
            </Card>

            {/* Lifestyle Preferences */}
            <Card>
              <CardHeader>
                <CardTitle>Lifestyle Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <MultiSelectDropdown
                  label="Food Preference"
                  options={[
                    { id: 'vegetarian', name: 'Vegetarian' },
                    { id: 'non_vegetarian', name: 'Non-Vegetarian' },
                    { id: 'eggetarian', name: 'Eggetarian' },
                    { id: 'vegan', name: 'Vegan' },
                  ]}
                  selectedIds={advancedPreferences.diet}
                  onChange={(values) => setAdvancedPreferences({ ...advancedPreferences, diet: values })}
                />

                <MultiSelectDropdown
                  label="Smoking Habit"
                  options={[
                    { id: 'none', name: 'No' },
                    { id: 'occasionally', name: 'Occasionally' },
                    { id: 'regularly', name: 'Regularly' },
                  ]}
                  selectedIds={advancedPreferences.smoking}
                  onChange={(values) => setAdvancedPreferences({ ...advancedPreferences, smoking: values })}
                />

                <MultiSelectDropdown
                  label="Drinking Habit"
                  options={[
                    { id: 'none', name: 'No' },
                    { id: 'occasionally', name: 'Occasionally' },
                    { id: 'regularly', name: 'Regularly' },
                  ]}
                  selectedIds={advancedPreferences.drinking}
                  onChange={(values) => setAdvancedPreferences({ ...advancedPreferences, drinking: values })}
                />
              </CardContent>
            </Card>

            {/* Hindu-specific Preferences */}
            {isHindu && (
              <Card>
                <CardHeader>
                  <CardTitle>Astrological Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <MultiSelectDropdown
                    label="Rasi / Moon Sign"
                    options={rasis.map(r => ({ id: r.id, name: r.name }))}
                    selectedIds={advancedPreferences.rasi}
                    onChange={(values) => setAdvancedPreferences({ ...advancedPreferences, rasi: values })}
                  />

                  <MultiSelectDropdown
                    label="Nakshatra / Star"
                    options={nakshatras.map(n => ({ id: n.id, name: n.name }))}
                    selectedIds={advancedPreferences.nakshatra}
                    onChange={(values) => setAdvancedPreferences({ ...advancedPreferences, nakshatra: values })}
                  />

                  <MultiSelectDropdown
                    label="Dosham"
                    options={doshams.map(d => ({ id: d.id, name: d.dosham_name }))}
                    selectedIds={advancedPreferences.dosham}
                    onChange={(values) => setAdvancedPreferences({ ...advancedPreferences, dosham: values })}
                  />

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="has_horoscope"
                      checked={preferences.has_horoscope}
                      onCheckedChange={(checked) => setPreferences({ ...preferences, has_horoscope: checked as boolean })}
                    />
                    <Label htmlFor="has_horoscope" className="cursor-pointer">
                      Prefer profiles with horoscope
                    </Label>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-4">
              <Button type="submit" disabled={submitting} className="flex-1">
                {submitting ? 'Saving...' : 'Save Preferences'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PartnerPreferences;
