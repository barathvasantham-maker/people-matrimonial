import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { ReligionCasteDropdowns } from '@/components/profile/ReligionCasteDropdowns';
import { AstrologyDropdowns } from '@/components/profile/AstrologyDropdowns';
import { LocationDropdowns } from '@/components/profile/LocationDropdowns';
import { EducationDropdown } from '@/components/profile/EducationDropdown';
import { OccupationDropdown } from '@/components/profile/OccupationDropdown';
import PhotoUpload from '@/components/PhotoUpload';
import { MotherTongueDropdown } from '@/components/profile/MotherTongueDropdown';

const EditProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  
  const [formData, setFormData] = useState<{
    full_name: string;
    gender: string;
    date_of_birth: string;
    height_cm: string;
    marital_status: string;
    children_status: string;
    religion_id: string | null;
    caste_id: string | null;
    sub_caste_id: string | null;
    christian_denomination_id: string | null;
    muslim_subdivision_id: string | null;
    jain_subcaste_id: string | null;
    parsi_jewish_id: string | null;
    rasi_id: string | null;
    nakshatra_id: string | null;
    dosham_id: string | null;
    gothram: string;
    astrology_chart_url: string;
    country_id: string | null;
    state_id: string | null;
    district_id: string | null;
    local_body_id: string | null;
    city: string;
    is_nri: boolean;
    native_country_id: string | null;
    native_state_id: string | null;
    native_district_id: string | null;
    native_local_body_id: string | null;
    native_city: string;
    education_id: string | null;
    additional_education_details: string;
    occupation_id: string | null;
    occupation_details: string;
    annual_income_range: string;
    about: string;
    mother_tongue_id: string | null;
    languages: string[];
    family_members: string;
    father_status: string;
    mother_status: string;
    siblings_male: string;
    siblings_female: string;
    brothers_married: string;
    brothers_married_children: string;
    brothers_unmarried: string;
    sisters_married: string;
    sisters_married_children: string;
    sisters_unmarried: string;
    food_preference: string;
    smoking_habit: string;
    drinking_habit: string;
  }>({
    full_name: '',
    gender: '',
    date_of_birth: '',
    height_cm: '',
    marital_status: '',
    children_status: 'none',
    religion_id: null,
    caste_id: null,
    sub_caste_id: null,
    christian_denomination_id: null,
    muslim_subdivision_id: null,
    jain_subcaste_id: null,
    parsi_jewish_id: null,
    rasi_id: null,
    nakshatra_id: null,
    dosham_id: null,
    gothram: '',
    astrology_chart_url: '',
    country_id: null,
    state_id: null,
    district_id: null,
    local_body_id: null,
    city: '',
    is_nri: false,
    native_country_id: null,
    native_state_id: null,
    native_district_id: null,
    native_local_body_id: null,
    native_city: '',
    education_id: null,
    additional_education_details: '',
    occupation_id: null,
    occupation_details: '',
    annual_income_range: '',
    about: '',
    mother_tongue_id: null,
    languages: [],
    family_members: '',
    father_status: '',
    mother_status: '',
    siblings_male: '',
    siblings_female: '',
    brothers_married: '',
    brothers_married_children: '',
    brothers_unmarried: '',
    sisters_married: '',
    sisters_married_children: '',
    sisters_unmarried: '',
    food_preference: 'vegetarian',
    smoking_habit: 'none',
    drinking_habit: 'none',
  });

  const [religions, setReligions] = useState<any[]>([]);
  const [selectedReligion, setSelectedReligion] = useState<any>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth/signin');
      return;
    }
    loadProfile();
    loadReligions();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('owner_user_id', user.id)
      .maybeSingle();

    if (error) {
      toast.error('Failed to load profile');
      navigate('/dashboard');
      return;
    }

    if (!data) {
      toast.info('No profile found. Create one first.');
      navigate('/profile/create');
      return;
    }

    setProfile(data);
    setFormData({
      full_name: data.full_name || '',
      gender: data.gender || '',
      date_of_birth: data.date_of_birth || '',
      height_cm: data.height_cm?.toString() || '',
      marital_status: data.marital_status || '',
      children_status: data.children_status || 'none',
      religion_id: data.religion_id || null,
      caste_id: data.caste_id || null,
      sub_caste_id: data.sub_caste_id || null,
      christian_denomination_id: data.christian_denomination_id || null,
      muslim_subdivision_id: data.muslim_subdivision_id || null,
      jain_subcaste_id: data.jain_subcaste_id || null,
      parsi_jewish_id: data.parsi_jewish_id || null,
      rasi_id: data.rasi_id || null,
      nakshatra_id: data.nakshatra_id || null,
      dosham_id: data.dosham_id || null,
      gothram: data.gothram || '',
      astrology_chart_url: data.astrology_chart_url || '',
      country_id: data.country_id || null,
      state_id: data.state_id || null,
      district_id: data.district_id || null,
      local_body_id: data.local_body_id || null,
      city: data.city || '',
      is_nri: data.is_nri || false,
      native_country_id: data.native_country_id || null,
      native_state_id: data.native_state_id || null,
      native_district_id: data.native_district_id || null,
      native_local_body_id: data.native_local_body_id || null,
      native_city: data.native_city || '',
      education_id: data.education_id || null,
      additional_education_details: data.additional_education_details || '',
      occupation_id: data.occupation_id || null,
      occupation_details: data.occupation_details || '',
      annual_income_range: data.annual_income_range || '',
      about: data.about || '',
      mother_tongue_id: data.mother_tongue_id || null,
      languages: data.languages || [],
      family_members: data.family_members?.toString() || '',
      father_status: data.father_status || '',
      mother_status: data.mother_status || '',
      siblings_male: data.siblings_male?.toString() || '',
      siblings_female: data.siblings_female?.toString() || '',
      brothers_married: data.brothers_married?.toString() || '',
      brothers_married_children: data.brothers_married_children?.toString() || '',
      brothers_unmarried: data.brothers_unmarried?.toString() || '',
      sisters_married: data.sisters_married?.toString() || '',
      sisters_married_children: data.sisters_married_children?.toString() || '',
      sisters_unmarried: data.sisters_unmarried?.toString() || '',
      food_preference: data.food_preference || 'vegetarian',
      smoking_habit: data.smoking_habit || 'none',
      drinking_habit: data.drinking_habit || 'none',
    });
    setLoading(false);
  };

  const loadReligions = async () => {
    const { data } = await supabase
      .from('religions_new')
      .select('*')
      .eq('is_active', true)
      .order('name');
    if (data) setReligions(data);
  };

  useEffect(() => {
    if (formData.religion_id && religions.length > 0) {
      const religion = religions.find(r => r.id === formData.religion_id);
      setSelectedReligion(religion);
    }
  }, [formData.religion_id, religions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const updateData: any = {
        full_name: formData.full_name || null,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth,
        height_cm: formData.height_cm ? parseInt(formData.height_cm) : null,
        marital_status: formData.marital_status,
        children_status: formData.children_status,
        religion_id: formData.religion_id || null,
        country_id: formData.country_id || null,
        state_id: formData.state_id || null,
        district_id: formData.district_id || null,
        local_body_id: formData.local_body_id || null,
        city: formData.city || null,
        is_nri: formData.is_nri,
        native_country_id: formData.native_country_id || null,
        native_state_id: formData.native_state_id || null,
        native_district_id: formData.native_district_id || null,
        native_local_body_id: formData.native_local_body_id || null,
        native_city: formData.native_city || null,
        education_id: formData.education_id || null,
        additional_education_details: formData.additional_education_details || null,
        occupation_id: formData.occupation_id || null,
        occupation_details: formData.occupation_details || null,
        annual_income_range: formData.annual_income_range || null,
        about: formData.about || null,
        mother_tongue_id: formData.mother_tongue_id || null,
        languages: formData.languages,
        family_members: formData.family_members ? parseInt(formData.family_members) : null,
        father_status: formData.father_status || null,
        mother_status: formData.mother_status || null,
        siblings_male: formData.siblings_male ? parseInt(formData.siblings_male) : null,
        siblings_female: formData.siblings_female ? parseInt(formData.siblings_female) : null,
        brothers_married: formData.brothers_married ? parseInt(formData.brothers_married) : null,
        brothers_married_children: formData.brothers_married_children ? parseInt(formData.brothers_married_children) : null,
        brothers_unmarried: formData.brothers_unmarried ? parseInt(formData.brothers_unmarried) : null,
        sisters_married: formData.sisters_married ? parseInt(formData.sisters_married) : null,
        sisters_married_children: formData.sisters_married_children ? parseInt(formData.sisters_married_children) : null,
        sisters_unmarried: formData.sisters_unmarried ? parseInt(formData.sisters_unmarried) : null,
        food_preference: formData.food_preference,
        smoking_habit: formData.smoking_habit,
        drinking_habit: formData.drinking_habit,
      };

      const religionName = selectedReligion?.name?.toLowerCase() || '';
      
      if (religionName === 'hindu') {
        updateData.caste_id = formData.caste_id || null;
        updateData.sub_caste_id = formData.sub_caste_id || null;
        updateData.rasi_id = formData.rasi_id || null;
        updateData.nakshatra_id = formData.nakshatra_id || null;
        updateData.dosham_id = formData.dosham_id || null;
        updateData.gothram = formData.gothram || null;
        updateData.astrology_chart_url = formData.astrology_chart_url || null;
      } else if (religionName === 'muslim') {
        updateData.muslim_subdivision_id = formData.muslim_subdivision_id || null;
      } else if (religionName === 'christian') {
        updateData.christian_denomination_id = formData.christian_denomination_id || null;
      } else if (religionName === 'jain') {
        updateData.jain_subcaste_id = formData.jain_subcaste_id || null;
      } else if (religionName === 'parsi' || religionName === 'jewish') {
        updateData.parsi_jewish_id = formData.parsi_jewish_id || null;
      }

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', profile.id);

      if (error) throw error;

      toast.success('Profile updated successfully!');
      navigate(`/profile/${profile.id}`);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading profile...</div>
      </div>
    );
  }

  const isHindu = selectedReligion?.name?.toLowerCase() === 'hindu';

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
          <h1 className="text-3xl font-bold mb-6">Edit Profile</h1>
          
          <form onSubmit={handleSubmit}>
            <Tabs defaultValue="personal" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
                <TabsTrigger value="personal">Personal</TabsTrigger>
                <TabsTrigger value="religion">Religion</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
                <TabsTrigger value="location">Location</TabsTrigger>
                <TabsTrigger value="family">Family</TabsTrigger>
                <TabsTrigger value="lifestyle">Lifestyle</TabsTrigger>
                <TabsTrigger value="photos">Photos</TabsTrigger>
                <TabsTrigger value="preferences">Preferences</TabsTrigger>
              </TabsList>

              {/* Personal Details Tab */}
              <TabsContent value="personal">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="full_name">Full Name *</Label>
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        placeholder="Enter full name"
                        required
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="gender">Gender *</Label>
                        <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })} required>
                          <SelectTrigger id="gender">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="dob">Date of Birth *</Label>
                        <Input
                          id="dob"
                          type="date"
                          value={formData.date_of_birth}
                          onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="height">Height (cm)</Label>
                        <Input
                          id="height"
                          type="number"
                          value={formData.height_cm}
                          onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="marital_status">Marital Status *</Label>
                        <Select value={formData.marital_status} onValueChange={(value) => setFormData({ ...formData, marital_status: value })} required>
                          <SelectTrigger id="marital_status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="never_married">Never Married</SelectItem>
                            <SelectItem value="divorced">Divorced</SelectItem>
                            <SelectItem value="widowed">Widowed</SelectItem>
                            <SelectItem value="separated">Awaiting Divorce</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.marital_status !== 'never_married' && (
                        <div>
                          <Label htmlFor="children_status">Children Status</Label>
                          <Select value={formData.children_status} onValueChange={(value) => setFormData({ ...formData, children_status: value })}>
                            <SelectTrigger id="children_status">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No Children</SelectItem>
                              <SelectItem value="living_together">Children Living Together</SelectItem>
                              <SelectItem value="living_separately">Children Living Separately</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      <div>
                        <Label htmlFor="mother_tongue_id">Mother Tongue *</Label>
                        <MotherTongueDropdown
                          value={formData.mother_tongue_id}
                          onChange={(value) => setFormData({ ...formData, mother_tongue_id: value })}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="about">About Yourself</Label>
                      <Textarea
                        id="about"
                        value={formData.about}
                        onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                        placeholder="Tell us about yourself..."
                        rows={5}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Religion & Caste Tab */}
              <TabsContent value="religion">
                <Card>
                  <CardHeader>
                    <CardTitle>Religion & Caste</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <ReligionCasteDropdowns
                      religionId={formData.religion_id}
                      casteId={formData.caste_id}
                      subCasteId={formData.sub_caste_id}
                      christianDenominationId={formData.christian_denomination_id}
                      muslimSubdivisionId={formData.muslim_subdivision_id}
                      jainSubcasteId={formData.jain_subcaste_id}
                      parsiJewishId={formData.parsi_jewish_id}
                      selectedReligionName={selectedReligion?.name || ""}
                      onReligionChange={(id) => {
                        setFormData({ 
                          ...formData, 
                          religion_id: id,
                          // Clear religion-specific fields when religion changes
                          caste_id: null,
                          sub_caste_id: null,
                          christian_denomination_id: null,
                          muslim_subdivision_id: null,
                          jain_subcaste_id: null,
                          parsi_jewish_id: null,
                          rasi_id: null,
                          nakshatra_id: null,
                          dosham_id: null
                        });
                        if (id && religions.length > 0) {
                          const religion = religions.find(r => r.id === id);
                          if (religion) {
                            setSelectedReligion(religion);
                          }
                        } else {
                          setSelectedReligion(null);
                        }
                      }}
                      onCasteChange={(id) => setFormData({ ...formData, caste_id: id, sub_caste_id: null })}
                      onSubCasteChange={(id) => setFormData({ ...formData, sub_caste_id: id })}
                      onChristianDenominationChange={(id) => setFormData({ ...formData, christian_denomination_id: id })}
                      onMuslimSubdivisionChange={(id) => setFormData({ ...formData, muslim_subdivision_id: id })}
                      onJainSubcasteChange={(id) => setFormData({ ...formData, jain_subcaste_id: id })}
                      onParsiJewishChange={(id) => setFormData({ ...formData, parsi_jewish_id: id })}
                    />

                    {isHindu && (
                      <div className="space-y-4 pt-6 border-t">
                        <h3 className="text-lg font-semibold">Horoscope Details</h3>
                        <AstrologyDropdowns
                          rasiId={formData.rasi_id}
                          nakshatraId={formData.nakshatra_id}
                          doshamId={formData.dosham_id}
                          astrologyChartUrl={formData.astrology_chart_url}
                          isHindu={isHindu}
                          onRasiChange={(id) => setFormData({ ...formData, rasi_id: id })}
                          onNakshatraChange={(id) => setFormData({ ...formData, nakshatra_id: id })}
                          onDoshamChange={(id) => setFormData({ ...formData, dosham_id: id })}
                          onAstrologyChartChange={(url) => setFormData({ ...formData, astrology_chart_url: url || '' })}
                        />
                        
                        <div>
                          <Label htmlFor="gothram">Gothram (Optional)</Label>
                          <Input
                            id="gothram"
                            value={formData.gothram}
                            onChange={(e) => setFormData({ ...formData, gothram: e.target.value })}
                            placeholder="Enter gothram"
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Education & Work Tab */}
              <TabsContent value="education">
                <Card>
                  <CardHeader>
                    <CardTitle>Education & Work</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <EducationDropdown
                      educationId={formData.education_id}
                      additionalDetails={formData.additional_education_details}
                      onEducationChange={(id) => setFormData({ ...formData, education_id: id || '' })}
                      onAdditionalDetailsChange={(details) => setFormData({ ...formData, additional_education_details: details })}
                    />
                    
                    <OccupationDropdown
                      occupationId={formData.occupation_id}
                      occupationDetails={formData.occupation_details}
                      annualIncomeRange={formData.annual_income_range}
                      onOccupationChange={(id) => setFormData({ ...formData, occupation_id: id || '' })}
                      onOccupationDetailsChange={(details) => setFormData({ ...formData, occupation_details: details })}
                      onAnnualIncomeRangeChange={(range) => setFormData({ ...formData, annual_income_range: range })}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Location Tab */}
              <TabsContent value="location">
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Current Location</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <LocationDropdowns
                        countryId={formData.country_id}
                        stateId={formData.state_id}
                        districtId={formData.district_id}
                        localBodyId={formData.local_body_id}
                        onCountryChange={(id) => setFormData({ ...formData, country_id: id || '' })}
                        onStateChange={(id) => setFormData({ ...formData, state_id: id || '' })}
                        onDistrictChange={(id) => setFormData({ ...formData, district_id: id || '' })}
                        onLocalBodyChange={(id) => setFormData({ ...formData, local_body_id: id || '' })}
                        onNRIChange={(isNRI) => setFormData({ ...formData, is_nri: isNRI })}
                      />
                      <div className="mt-4">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Native Place</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <LocationDropdowns
                        countryId={formData.native_country_id}
                        stateId={formData.native_state_id}
                        districtId={formData.native_district_id}
                        localBodyId={formData.native_local_body_id}
                        onCountryChange={(id) => setFormData({ ...formData, native_country_id: id || '' })}
                        onStateChange={(id) => setFormData({ ...formData, native_state_id: id || '' })}
                        onDistrictChange={(id) => setFormData({ ...formData, native_district_id: id || '' })}
                        onLocalBodyChange={(id) => setFormData({ ...formData, native_local_body_id: id || '' })}
                        onNRIChange={() => {}}
                      />
                      <div className="mt-4">
                        <Label htmlFor="native_city">Native City</Label>
                        <Input
                          id="native_city"
                          value={formData.native_city}
                          onChange={(e) => setFormData({ ...formData, native_city: e.target.value })}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Family Tab */}
              <TabsContent value="family">
                <Card>
                  <CardHeader>
                    <CardTitle>Family Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="family_members">Total Family Members</Label>
                        <Input
                          id="family_members"
                          type="number"
                          value={formData.family_members}
                          onChange={(e) => setFormData({ ...formData, family_members: e.target.value })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="father_status">Father's Occupation</Label>
                        <Input
                          id="father_status"
                          value={formData.father_status}
                          onChange={(e) => setFormData({ ...formData, father_status: e.target.value })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="mother_status">Mother's Occupation</Label>
                        <Input
                          id="mother_status"
                          value={formData.mother_status}
                          onChange={(e) => setFormData({ ...formData, mother_status: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 mt-6">
                      <div className="space-y-4">
                        <h4 className="font-semibold">Brothers</h4>
                        <div>
                          <Label htmlFor="brothers_married">Married</Label>
                          <Select 
                            value={formData.brothers_married?.toString() || '0'} 
                            onValueChange={(value) => setFormData({ ...formData, brothers_married: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 1, 2, 3, 4, 5].map(num => (
                                <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {parseInt(formData.brothers_married || '0') > 0 && (
                          <div>
                            <Label htmlFor="brothers_married_children">Children of Married Brothers</Label>
                            <Select 
                              value={formData.brothers_married_children?.toString() || '0'} 
                              onValueChange={(value) => setFormData({ ...formData, brothers_married_children: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                  <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        <div>
                          <Label htmlFor="brothers_unmarried">Unmarried</Label>
                          <Select 
                            value={formData.brothers_unmarried?.toString() || '0'} 
                            onValueChange={(value) => setFormData({ ...formData, brothers_unmarried: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 1, 2, 3, 4, 5].map(num => (
                                <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-semibold">Sisters</h4>
                        <div>
                          <Label htmlFor="sisters_married">Married</Label>
                          <Select 
                            value={formData.sisters_married?.toString() || '0'} 
                            onValueChange={(value) => setFormData({ ...formData, sisters_married: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 1, 2, 3, 4, 5].map(num => (
                                <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {parseInt(formData.sisters_married || '0') > 0 && (
                          <div>
                            <Label htmlFor="sisters_married_children">Children of Married Sisters</Label>
                            <Select 
                              value={formData.sisters_married_children?.toString() || '0'} 
                              onValueChange={(value) => setFormData({ ...formData, sisters_married_children: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                  <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        <div>
                          <Label htmlFor="sisters_unmarried">Unmarried</Label>
                          <Select 
                            value={formData.sisters_unmarried?.toString() || '0'} 
                            onValueChange={(value) => setFormData({ ...formData, sisters_unmarried: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 1, 2, 3, 4, 5].map(num => (
                                <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Lifestyle Tab */}
              <TabsContent value="lifestyle">
                <Card>
                  <CardHeader>
                    <CardTitle>Lifestyle</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="food_preference">Food Preference</Label>
                        <Select value={formData.food_preference} onValueChange={(value) => setFormData({ ...formData, food_preference: value })}>
                          <SelectTrigger id="food_preference">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="vegetarian">Vegetarian</SelectItem>
                            <SelectItem value="non_vegetarian">Non-Vegetarian</SelectItem>
                            <SelectItem value="eggetarian">Eggetarian</SelectItem>
                            <SelectItem value="vegan">Vegan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="smoking_habit">Smoking Habit</Label>
                        <Select value={formData.smoking_habit} onValueChange={(value) => setFormData({ ...formData, smoking_habit: value })}>
                          <SelectTrigger id="smoking_habit">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No</SelectItem>
                            <SelectItem value="occasionally">Occasionally</SelectItem>
                            <SelectItem value="regularly">Regularly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="drinking_habit">Drinking Habit</Label>
                        <Select value={formData.drinking_habit} onValueChange={(value) => setFormData({ ...formData, drinking_habit: value })}>
                          <SelectTrigger id="drinking_habit">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No</SelectItem>
                            <SelectItem value="occasionally">Occasionally</SelectItem>
                            <SelectItem value="regularly">Regularly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Photos Tab */}
              <TabsContent value="photos">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Photos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {profile && (
                      <PhotoUpload
                        profileId={profile.id}
                        currentPhotos={profile.photos || []}
                        privacy={profile.privacy || 'public'}
                        onPhotosUpdated={(photos) => setProfile({ ...profile, photos })}
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Partner Preferences Tab */}
              <TabsContent value="preferences">
                <Card>
                  <CardHeader>
                    <CardTitle>Partner Preferences</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">
                      Click the button below to edit your partner preferences
                    </p>
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => navigate('/dashboard/preferences')}
                    >
                      Edit Partner Preferences
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <div className="flex gap-4 mt-6">
              <Button type="submit" disabled={submitting} className="flex-1">
                {submitting ? 'Saving...' : 'Save Changes'}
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

export default EditProfile;
