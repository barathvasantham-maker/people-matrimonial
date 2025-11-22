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
  
  const [formData, setFormData] = useState({
    gender: '',
    date_of_birth: '',
    height_cm: '',
    marital_status: '',
    children_status: 'none',
    religion_id: '',
    caste_id: '',
    sub_caste_id: '',
    christian_denomination_id: '',
    muslim_subdivision_id: '',
    jain_subcaste_id: '',
    parsi_jewish_id: '',
    rasi_id: '',
    nakshatra_id: '',
    dosham_id: '',
    astrology_chart_url: '',
    country_id: '',
    state_id: '',
    district_id: '',
    local_body_id: '',
    city: '',
    is_nri: false,
    native_country_id: '',
    native_state_id: '',
    native_district_id: '',
    native_local_body_id: '',
    native_city: '',
    education_id: '',
    additional_education_details: '',
    occupation_id: '',
    occupation_details: '',
    annual_income_range: '',
    about: '',
    mother_tongue_id: '',
    languages: [] as string[],
    family_members: '',
    father_status: '',
    mother_status: '',
    siblings_male: '',
    siblings_female: '',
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
      gender: data.gender || '',
      date_of_birth: data.date_of_birth || '',
      height_cm: data.height_cm?.toString() || '',
      marital_status: data.marital_status || '',
      children_status: data.children_status || 'none',
      religion_id: data.religion_id || '',
      caste_id: data.caste_id || '',
      sub_caste_id: data.sub_caste_id || '',
      christian_denomination_id: data.christian_denomination_id || '',
      muslim_subdivision_id: data.muslim_subdivision_id || '',
      jain_subcaste_id: data.jain_subcaste_id || '',
      parsi_jewish_id: data.parsi_jewish_id || '',
      rasi_id: data.rasi_id || '',
      nakshatra_id: data.nakshatra_id || '',
      dosham_id: data.dosham_id || '',
      astrology_chart_url: data.astrology_chart_url || '',
      country_id: data.country_id || '',
      state_id: data.state_id || '',
      district_id: data.district_id || '',
      local_body_id: data.local_body_id || '',
      city: data.city || '',
      is_nri: data.is_nri || false,
      native_country_id: data.native_country_id || '',
      native_state_id: data.native_state_id || '',
      native_district_id: data.native_district_id || '',
      native_local_body_id: data.native_local_body_id || '',
      native_city: data.native_city || '',
      education_id: data.education_id || '',
      additional_education_details: data.additional_education_details || '',
      occupation_id: data.occupation_id || '',
      occupation_details: data.occupation_details || '',
      annual_income_range: data.annual_income_range || '',
      about: data.about || '',
      mother_tongue_id: data.mother_tongue_id || '',
      languages: data.languages || [],
      family_members: data.family_members?.toString() || '',
      father_status: data.father_status || '',
      mother_status: data.mother_status || '',
      siblings_male: data.siblings_male?.toString() || '',
      siblings_female: data.siblings_female?.toString() || '',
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
              <TabsList className="grid w-full grid-cols-4 lg:grid-cols-9">
                <TabsTrigger value="personal">Personal</TabsTrigger>
                <TabsTrigger value="religion">Religion</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
                <TabsTrigger value="location">Location</TabsTrigger>
                <TabsTrigger value="family">Family</TabsTrigger>
                <TabsTrigger value="lifestyle">Lifestyle</TabsTrigger>
                {isHindu && <TabsTrigger value="horoscope">Horoscope</TabsTrigger>}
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
                            <SelectItem value="unmarried">Unmarried</SelectItem>
                            <SelectItem value="divorced">Divorced</SelectItem>
                            <SelectItem value="widowed">Widowed</SelectItem>
                            <SelectItem value="awaiting_divorce">Awaiting Divorce</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.marital_status !== 'unmarried' && (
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
                  <CardContent>
                    <ReligionCasteDropdowns
                      religionId={formData.religion_id}
                      casteId={formData.caste_id}
                      subCasteId={formData.sub_caste_id}
                      christianDenominationId={formData.christian_denomination_id}
                      muslimSubdivisionId={formData.muslim_subdivision_id}
                      jainSubcasteId={formData.jain_subcaste_id}
                      parsiJewishId={formData.parsi_jewish_id}
                      onReligionChange={(id) => setFormData({ ...formData, religion_id: id || '' })}
                      onCasteChange={(id) => setFormData({ ...formData, caste_id: id || '' })}
                      onSubCasteChange={(id) => setFormData({ ...formData, sub_caste_id: id || '' })}
                      onChristianDenominationChange={(id) => setFormData({ ...formData, christian_denomination_id: id || '' })}
                      onMuslimSubdivisionChange={(id) => setFormData({ ...formData, muslim_subdivision_id: id || '' })}
                      onJainSubcasteChange={(id) => setFormData({ ...formData, jain_subcaste_id: id || '' })}
                      onParsiJewishChange={(id) => setFormData({ ...formData, parsi_jewish_id: id || '' })}
                    />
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

                      <div>
                        <Label htmlFor="siblings_male">Number of Brothers</Label>
                        <Input
                          id="siblings_male"
                          type="number"
                          value={formData.siblings_male}
                          onChange={(e) => setFormData({ ...formData, siblings_male: e.target.value })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="siblings_female">Number of Sisters</Label>
                        <Input
                          id="siblings_female"
                          type="number"
                          value={formData.siblings_female}
                          onChange={(e) => setFormData({ ...formData, siblings_female: e.target.value })}
                        />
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

              {/* Horoscope Tab (Hindu only) */}
              {isHindu && (
                <TabsContent value="horoscope">
                  <Card>
                    <CardHeader>
                      <CardTitle>Horoscope Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <AstrologyDropdowns
                        rasiId={formData.rasi_id}
                        nakshatraId={formData.nakshatra_id}
                        doshamId={formData.dosham_id}
                        astrologyChartUrl={formData.astrology_chart_url}
                        isHindu={isHindu}
                        onRasiChange={(id) => setFormData({ ...formData, rasi_id: id || '' })}
                        onNakshatraChange={(id) => setFormData({ ...formData, nakshatra_id: id || '' })}
                        onDoshamChange={(id) => setFormData({ ...formData, dosham_id: id || '' })}
                        onAstrologyChartChange={(url) => setFormData({ ...formData, astrology_chart_url: url || '' })}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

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
