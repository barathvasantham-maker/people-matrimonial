import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Upload, X, ArrowLeft, Plus } from "lucide-react";

interface LookupOption {
  id: string;
  name: string;
}

interface SiblingDetail {
  gender: 'male' | 'female';
  marital_status: 'married' | 'unmarried';
  has_children?: boolean;
  children_count?: number;
}

export default function CreateProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Lookup data
  const [indianStates, setIndianStates] = useState<LookupOption[]>([]);
  const [muslimSubdivisions, setMuslimSubdivisions] = useState<LookupOption[]>([]);
  const [christianSubdivisions, setChristianSubdivisions] = useState<LookupOption[]>([]);
  const [hinduCastes, setHinduCastes] = useState<LookupOption[]>([]);
  const [subcastes, setSubcastes] = useState<LookupOption[]>([]);
  const [nakshatras, setNakshatras] = useState<LookupOption[]>([]);
  const [rassis, setRassis] = useState<LookupOption[]>([]);
  const [siblingDetails, setSiblingDetails] = useState<SiblingDetail[]>([]);

  const [formData, setFormData] = useState({
    profile_display_id: "",
    profile_created_by: "",
    gender: "",
    date_of_birth: "",
    height_cm: "",
    marital_status: "",
    children_status: "none",
    child_living_status: "",
    physical_condition: "Normal",
    education: "",
    profession: "",
    income_range: "",
    assets: "",
    religion: "",
    muslim_subdivision: "",
    christian_subdivision: "",
    caste: "",
    subcaste: "",
    nakshatra: "",
    rassi: "",
    mother_tongue: "",
    native_city: "",
    native_state: "",
    city: "",
    state: "",
    country: "IN",
    smoking_habit: "none",
    drinking_habit: "none",
    food_preference: "vegetarian",
    father_status: "",
    mother_status: "",
    siblings_female: "0",
    siblings_male: "0",
    about: "",
    contact_phone: "",
    contact_email: "",
    contact_whatsapp: "",
  });

  // Load lookup data on mount
  useEffect(() => {
    loadLookupData();
    const profileId = location.state?.profileId;
    if (profileId && user) {
      setEditingProfileId(profileId);
      loadProfile(profileId);
    } else {
      setLoadingProfile(false);
    }
  }, [location.state, user]);

  // Load subcastes when caste changes
  useEffect(() => {
    if (formData.caste && shouldShowCaste()) {
      loadSubcastes(formData.caste);
    }
  }, [formData.caste]);

  const loadLookupData = async () => {
    try {
      const [states, muslimSubs, christianSubs, castes, stars, zodiacs] = await Promise.all([
        supabase.from('indian_states').select('id, state_name').order('state_name'),
        supabase.from('muslim_subdivisions').select('id, name').order('name'),
        supabase.from('christian_subdivisions').select('id, name').order('name'),
        supabase.from('hindu_castes').select('id, name').order('name'),
        supabase.from('nakshatras').select('id, name').order('name'),
        supabase.from('rassis').select('id, name').order('name'),
      ]);

      if (states.data) setIndianStates(states.data.map(s => ({ id: s.id, name: s.state_name })));
      if (muslimSubs.data) setMuslimSubdivisions(muslimSubs.data);
      if (christianSubs.data) setChristianSubdivisions(christianSubs.data);
      if (castes.data) setHinduCastes(castes.data);
      if (stars.data) setNakshatras(stars.data);
      if (zodiacs.data) setRassis(zodiacs.data);
    } catch (error: any) {
      console.error('Failed to load lookup data:', error);
    }
  };

  const loadSubcastes = async (casteName: string) => {
    try {
      const { data: casteData } = await supabase
        .from('hindu_castes')
        .select('id')
        .eq('name', casteName)
        .single();

      if (casteData) {
        const { data } = await supabase
          .from('subcastes')
          .select('id, name')
          .eq('caste_id', casteData.id)
          .order('name');

        if (data) setSubcastes(data);
      }
    } catch (error: any) {
      console.error('Failed to load subcastes:', error);
    }
  };

  const loadProfile = async (profileId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profileId)
        .eq('owner_user_id', user?.id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          profile_display_id: data.profile_display_id || "",
          profile_created_by: data.profile_created_by || "",
          gender: data.gender || "",
          date_of_birth: data.date_of_birth || "",
          height_cm: data.height_cm?.toString() || "",
          marital_status: data.marital_status || "",
          children_status: data.children_status || "none",
          child_living_status: "",
          physical_condition: data.physical_condition || "Normal",
          education: data.education || "",
          profession: data.profession || "",
          income_range: data.income_range || "",
          assets: data.assets || "",
          religion: data.religion || "",
          muslim_subdivision: data.muslim_subdivision || "",
          christian_subdivision: data.christian_subdivision || "",
          caste: data.caste || "",
          subcaste: data.subcaste || "",
          nakshatra: data.nakshatra || "",
          rassi: data.rassi || "",
          mother_tongue: data.mother_tongue || "",
          native_city: data.native_city || "",
          native_state: data.native_state || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "IN",
          smoking_habit: data.smoking_habit || "none",
          drinking_habit: data.drinking_habit || "none",
          food_preference: data.food_preference || "vegetarian",
          father_status: data.father_status || "",
          mother_status: data.mother_status || "",
          siblings_female: data.siblings_female?.toString() || "0",
          siblings_male: data.siblings_male?.toString() || "0",
          about: data.about || "",
          contact_phone: data.contact_phone || "",
          contact_email: data.contact_email || "",
          contact_whatsapp: data.contact_whatsapp || "",
        });
        setPhotos(data.photos || []);
        
        if (data.siblings_details && Array.isArray(data.siblings_details)) {
          setSiblingDetails(data.siblings_details as unknown as SiblingDetail[]);
        }
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to load profile");
      navigate('/dashboard');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Reset conditional fields when religion changes
      if (field === "religion") {
        updated.muslim_subdivision = "";
        updated.christian_subdivision = "";
        updated.caste = "";
        updated.subcaste = "";
        updated.nakshatra = "";
        updated.rassi = "";
      }
      
      // Reset subcaste when caste changes
      if (field === "caste") {
        updated.subcaste = "";
      }

      return updated;
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name} is not an image file`);
          continue;
        }

        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is too large (max 5MB)`);
          continue;
        }

        const fileName = `${user?.id}/${Date.now()}_${file.name}`;
        const { data, error } = await supabase.storage
          .from('profile-photos-public')
          .upload(fileName, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('profile-photos-public')
          .getPublicUrl(fileName);

        setPhotos(prev => [...prev, publicUrl]);
      }
      toast.success("Photos uploaded successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload photos");
    } finally {
      setUploadingPhotos(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const addSibling = () => {
    setSiblingDetails(prev => [...prev, { 
      gender: 'male', 
      marital_status: 'unmarried',
      has_children: false,
      children_count: 0
    }]);
  };

  const updateSibling = (index: number, field: keyof SiblingDetail, value: any) => {
    setSiblingDetails(prev => prev.map((sib, i) => 
      i === index ? { ...sib, [field]: value } : sib
    ));
  };

  const removeSibling = (index: number) => {
    setSiblingDetails(prev => prev.filter((_, i) => i !== index));
  };

  const shouldShowMuslimSubdivision = () => {
    return formData.religion.toLowerCase() === 'muslim';
  };

  const shouldShowChristianSubdivision = () => {
    return formData.religion.toLowerCase() === 'christian';
  };

  const shouldShowCaste = () => {
    const religionsWithCaste = ['hindu', 'jain', 'buddhist', 'sikh'];
    return religionsWithCaste.includes(formData.religion.toLowerCase());
  };

  const shouldShowAstrology = () => {
    const religionsWithAstrology = ['hindu', 'jain', 'buddhist', 'sikh'];
    return religionsWithAstrology.includes(formData.religion.toLowerCase());
  };

  const shouldShowMaritalFields = () => {
    return formData.marital_status && formData.marital_status !== 'never_married';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error("You must be logged in to create a profile");
      return;
    }

    if (photos.length === 0) {
      toast.error("Please upload at least one photo");
      return;
    }

    const allowedMarital = ["never_married", "divorced", "widowed", "separated"] as const;
    if (!allowedMarital.includes(formData.marital_status as any)) {
      toast.error("Please select a valid marital status");
      return;
    }

    setLoading(true);
    try {
      const profileData: any = {
        owner_user_id: user.id,
        profile_created_by: formData.profile_created_by,
        gender: formData.gender as any,
        date_of_birth: formData.date_of_birth,
        height_cm: formData.height_cm ? parseInt(formData.height_cm) : null,
        marital_status: formData.marital_status as any,
        children_status: formData.children_status as any,
        physical_condition: formData.physical_condition,
        education: formData.education,
        profession: formData.profession,
        income_range: formData.income_range,
        assets: formData.assets,
        religion: formData.religion,
        mother_tongue: formData.mother_tongue,
        native_city: formData.native_city,
        native_state: formData.native_state,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        smoking_habit: formData.smoking_habit as any,
        drinking_habit: formData.drinking_habit as any,
        food_preference: formData.food_preference as any,
        father_status: formData.father_status,
        mother_status: formData.mother_status,
        siblings_female: parseInt(formData.siblings_female) || 0,
        siblings_male: parseInt(formData.siblings_male) || 0,
        siblings_details: siblingDetails,
        about: formData.about,
        photos: photos,
        contact_phone: formData.contact_phone,
        contact_email: formData.contact_email,
        contact_whatsapp: formData.contact_whatsapp,
        status: 'draft' as const,
        privacy: 'public' as const,
      };

      // Add conditional fields
      if (shouldShowMuslimSubdivision()) {
        profileData.muslim_subdivision = formData.muslim_subdivision;
      }
      if (shouldShowChristianSubdivision()) {
        profileData.christian_subdivision = formData.christian_subdivision;
      }
      if (shouldShowCaste()) {
        profileData.caste = formData.caste;
        profileData.subcaste = formData.subcaste;
      }
      if (shouldShowAstrology()) {
        profileData.nakshatra = formData.nakshatra;
        profileData.rassi = formData.rassi;
      }

      if (editingProfileId) {
        const { error } = await supabase
          .from("profiles")
          .update(profileData)
          .eq('id', editingProfileId)
          .eq('owner_user_id', user.id);

        if (error) throw error;
        toast.success("Profile updated successfully!");
      } else {
        const { error } = await supabase
          .from("profiles")
          .insert(profileData);

        if (error) throw error;
        toast.success("Profile created successfully! Your unique Profile ID has been generated.");
      }

      navigate("/dashboard", { replace: true });
    } catch (error: any) {
      toast.error(error.message || `Failed to ${editingProfileId ? 'update' : 'create'} profile`);
    } finally {
      setLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-secondary/20 to-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {!editingProfileId && (
          <div className="mb-4">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        )}
        <Card className="shadow-2xl border-0 backdrop-blur-sm bg-background/95">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {editingProfileId ? 'Edit Your Profile' : 'Create Your Profile'}
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              {editingProfileId ? 'Update your details' : 'Share your details to find your perfect match'}
            </p>
            {formData.profile_display_id && (
              <div className="mt-4 p-3 bg-primary/10 rounded-lg">
                <p className="text-sm text-muted-foreground">Profile ID</p>
                <p className="text-2xl font-bold text-primary">{formData.profile_display_id}</p>
              </div>
            )}
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Profile Created By */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Profile Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="profile_created_by">Profile Created By *</Label>
                    <Select 
                      value={formData.profile_created_by}
                      onValueChange={(value) => handleInputChange("profile_created_by", value)} 
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Self">Self</SelectItem>
                        <SelectItem value="Parent">Parent</SelectItem>
                        <SelectItem value="Sibling">Sibling</SelectItem>
                        <SelectItem value="Relative">Relative</SelectItem>
                        <SelectItem value="Friend">Friend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="gender">Gender *</Label>
                    <Select 
                      value={formData.gender}
                      onValueChange={(value) => handleInputChange("gender", value)} 
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="date_of_birth">Date of Birth *</Label>
                    <Input
                      id="date_of_birth"
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(e) => handleInputChange("date_of_birth", e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="height_cm">Height (cm)</Label>
                    <Input
                      id="height_cm"
                      type="number"
                      value={formData.height_cm}
                      onChange={(e) => handleInputChange("height_cm", e.target.value)}
                      placeholder="e.g., 170"
                    />
                  </div>

                  <div>
                    <Label htmlFor="physical_condition">Physical Condition</Label>
                    <Select 
                      value={formData.physical_condition}
                      onValueChange={(value) => handleInputChange("physical_condition", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Normal">Normal</SelectItem>
                        <SelectItem value="Physically Challenged">Physically Challenged</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Marital Status & Family */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Marital Status & Family</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="marital_status">Marital Status *</Label>
                    <Select 
                      value={formData.marital_status}
                      onValueChange={(value) => handleInputChange("marital_status", value)} 
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="never_married">Never Married</SelectItem>
                        <SelectItem value="divorced">Divorced</SelectItem>
                        <SelectItem value="separated">Separated</SelectItem>
                        <SelectItem value="widowed">Widowed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {shouldShowMaritalFields() && (
                    <>
                      <div>
                        <Label htmlFor="children_status">Do you have children?</Label>
                        <Select 
                          value={formData.children_status}
                          onValueChange={(value) => handleInputChange("children_status", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No Children</SelectItem>
                            <SelectItem value="have_children">Have Children</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.children_status === "have_children" && (
                        <div>
                          <Label htmlFor="child_living_status">Child Status</Label>
                          <Select 
                            value={formData.child_living_status}
                            onValueChange={(value) => handleInputChange("child_living_status", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="with_me">Staying with Me</SelectItem>
                              <SelectItem value="with_parent">Staying with Father/Mother</SelectItem>
                              <SelectItem value="independent">Living Independently</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </>
                  )}

                  <div>
                    <Label htmlFor="father_status">Father Status</Label>
                    <Select 
                      value={formData.father_status}
                      onValueChange={(value) => handleInputChange("father_status", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Alive">Alive</SelectItem>
                        <SelectItem value="Deceased">Deceased</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="mother_status">Mother Status</Label>
                    <Select 
                      value={formData.mother_status}
                      onValueChange={(value) => handleInputChange("mother_status", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Alive">Alive</SelectItem>
                        <SelectItem value="Deceased">Deceased</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="siblings_female">Number of Sisters</Label>
                    <Input
                      id="siblings_female"
                      type="number"
                      min="0"
                      value={formData.siblings_female}
                      onChange={(e) => handleInputChange("siblings_female", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="siblings_male">Number of Brothers</Label>
                    <Input
                      id="siblings_male"
                      type="number"
                      min="0"
                      value={formData.siblings_male}
                      onChange={(e) => handleInputChange("siblings_male", e.target.value)}
                    />
                  </div>
                </div>

                {/* Sibling Details */}
                {(parseInt(formData.siblings_female) + parseInt(formData.siblings_male)) > 0 && (
                  <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Sibling Details (Optional)</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addSibling}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Sibling Info
                      </Button>
                    </div>
                    {siblingDetails.map((sibling, index) => (
                      <Card key={index} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <Select
                            value={sibling.gender}
                            onValueChange={(value: any) => updateSibling(index, 'gender', value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Brother</SelectItem>
                              <SelectItem value="female">Sister</SelectItem>
                            </SelectContent>
                          </Select>

                          <Select
                            value={sibling.marital_status}
                            onValueChange={(value: any) => updateSibling(index, 'marital_status', value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="married">Married</SelectItem>
                              <SelectItem value="unmarried">Unmarried</SelectItem>
                            </SelectContent>
                          </Select>

                          {sibling.marital_status === 'married' && (
                            <div className="flex gap-2">
                              <Select
                                value={sibling.has_children ? 'yes' : 'no'}
                                onValueChange={(value) => updateSibling(index, 'has_children', value === 'yes')}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Has Children?" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="yes">Has Children</SelectItem>
                                  <SelectItem value="no">No Children</SelectItem>
                                </SelectContent>
                              </Select>

                              {sibling.has_children && (
                                <Input
                                  type="number"
                                  min="0"
                                  placeholder="Count"
                                  value={sibling.children_count || 0}
                                  onChange={(e) => updateSibling(index, 'children_count', parseInt(e.target.value) || 0)}
                                  className="w-24"
                                />
                              )}
                            </div>
                          )}

                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            onClick={() => removeSibling(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Religious & Astrological Details */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Religious & Astrological Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="religion">Religion *</Label>
                    <Select 
                      value={formData.religion}
                      onValueChange={(value) => handleInputChange("religion", value)}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select religion" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hindu">Hindu</SelectItem>
                        <SelectItem value="Muslim">Muslim</SelectItem>
                        <SelectItem value="Christian">Christian</SelectItem>
                        <SelectItem value="Sikh">Sikh</SelectItem>
                        <SelectItem value="Jain">Jain</SelectItem>
                        <SelectItem value="Buddhist">Buddhist</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Conditional: Muslim Subdivision */}
                  {shouldShowMuslimSubdivision() && (
                    <div>
                      <Label htmlFor="muslim_subdivision">Muslim Sub-division</Label>
                      <Select 
                        value={formData.muslim_subdivision}
                        onValueChange={(value) => handleInputChange("muslim_subdivision", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {muslimSubdivisions.map(sub => (
                            <SelectItem key={sub.id} value={sub.name}>{sub.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Conditional: Christian Subdivision */}
                  {shouldShowChristianSubdivision() && (
                    <div>
                      <Label htmlFor="christian_subdivision">Christian Sub-division</Label>
                      <Select 
                        value={formData.christian_subdivision}
                        onValueChange={(value) => handleInputChange("christian_subdivision", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {christianSubdivisions.map(sub => (
                            <SelectItem key={sub.id} value={sub.name}>{sub.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Conditional: Caste (Hindu/Jain/etc) */}
                  {shouldShowCaste() && (
                    <>
                      <div>
                        <Label htmlFor="caste">Caste</Label>
                        <Select 
                          value={formData.caste}
                          onValueChange={(value) => handleInputChange("caste", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select caste" />
                          </SelectTrigger>
                          <SelectContent>
                            {hinduCastes.map(caste => (
                              <SelectItem key={caste.id} value={caste.name}>{caste.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.caste && subcastes.length > 0 && (
                        <div>
                          <Label htmlFor="subcaste">Subcaste</Label>
                          <Select 
                            value={formData.subcaste}
                            onValueChange={(value) => handleInputChange("subcaste", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select subcaste" />
                            </SelectTrigger>
                            <SelectContent>
                              {subcastes.map(subcaste => (
                                <SelectItem key={subcaste.id} value={subcaste.name}>{subcaste.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </>
                  )}

                  {/* Conditional: Star & Rassi (Hindu/Jain/Sikh/Buddhist) */}
                  {shouldShowAstrology() && (
                    <>
                      <div>
                        <Label htmlFor="nakshatra">Star / Nakshatra</Label>
                        <Select 
                          value={formData.nakshatra}
                          onValueChange={(value) => handleInputChange("nakshatra", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select star" />
                          </SelectTrigger>
                          <SelectContent>
                            {nakshatras.map(star => (
                              <SelectItem key={star.id} value={star.name}>{star.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="rassi">Rassi / Zodiac</Label>
                        <Select 
                          value={formData.rassi}
                          onValueChange={(value) => handleInputChange("rassi", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select rassi" />
                          </SelectTrigger>
                          <SelectContent>
                            {rassis.map(rassi => (
                              <SelectItem key={rassi.id} value={rassi.name}>{rassi.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </>
                  )}

                  <div>
                    <Label htmlFor="mother_tongue">Mother Tongue</Label>
                    <Select 
                      value={formData.mother_tongue}
                      onValueChange={(value) => handleInputChange("mother_tongue", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Tamil">Tamil</SelectItem>
                        <SelectItem value="Hindi">Hindi</SelectItem>
                        <SelectItem value="Telugu">Telugu</SelectItem>
                        <SelectItem value="Malayalam">Malayalam</SelectItem>
                        <SelectItem value="Kannada">Kannada</SelectItem>
                        <SelectItem value="Marathi">Marathi</SelectItem>
                        <SelectItem value="Bengali">Bengali</SelectItem>
                        <SelectItem value="Gujarati">Gujarati</SelectItem>
                        <SelectItem value="Punjabi">Punjabi</SelectItem>
                        <SelectItem value="Urdu">Urdu</SelectItem>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Professional & Educational Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="education">Highest Education</Label>
                    <Select 
                      value={formData.education}
                      onValueChange={(value) => handleInputChange("education", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High School">High School</SelectItem>
                        <SelectItem value="Diploma">Diploma</SelectItem>
                        <SelectItem value="Bachelor's Degree">Bachelor's Degree</SelectItem>
                        <SelectItem value="Master's Degree">Master's Degree</SelectItem>
                        <SelectItem value="PhD">PhD</SelectItem>
                        <SelectItem value="CA">CA</SelectItem>
                        <SelectItem value="MBA">MBA</SelectItem>
                        <SelectItem value="MBBS">MBBS</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="profession">Occupation</Label>
                    <Select 
                      value={formData.profession}
                      onValueChange={(value) => handleInputChange("profession", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Software Engineer">Software Engineer</SelectItem>
                        <SelectItem value="Doctor">Doctor</SelectItem>
                        <SelectItem value="Teacher">Teacher</SelectItem>
                        <SelectItem value="Business Owner">Business Owner</SelectItem>
                        <SelectItem value="Civil Servant">Civil Servant</SelectItem>
                        <SelectItem value="Accountant">Accountant</SelectItem>
                        <SelectItem value="Student">Student</SelectItem>
                        <SelectItem value="Unemployed">Unemployed</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="income_range">Annual Income</Label>
                    <Select 
                      value={formData.income_range}
                      onValueChange={(value) => handleInputChange("income_range", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="No Income">No Income</SelectItem>
                        <SelectItem value="Below 2 Lakh">Below 2 Lakh</SelectItem>
                        <SelectItem value="2-5 Lakh">2-5 Lakh</SelectItem>
                        <SelectItem value="5-10 Lakh">5-10 Lakh</SelectItem>
                        <SelectItem value="10-20 Lakh">10-20 Lakh</SelectItem>
                        <SelectItem value="20-50 Lakh">20-50 Lakh</SelectItem>
                        <SelectItem value="Over 50 Lakh">Over 50 Lakh</SelectItem>
                        <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="assets">Assets</Label>
                    <Input
                      id="assets"
                      value={formData.assets}
                      onChange={(e) => handleInputChange("assets", e.target.value)}
                      placeholder="e.g., House, Car, Land"
                    />
                  </div>
                </div>
              </div>

              {/* Location Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Location & Native Place</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="country">Country of Residence *</Label>
                    <Select 
                      value={formData.country}
                      onValueChange={(value) => handleInputChange("country", value)}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IN">India</SelectItem>
                        <SelectItem value="US">USA</SelectItem>
                        <SelectItem value="UK">UK</SelectItem>
                        <SelectItem value="CA">Canada</SelectItem>
                        <SelectItem value="AU">Australia</SelectItem>
                        <SelectItem value="SG">Singapore</SelectItem>
                        <SelectItem value="AE">UAE</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="state">Current State</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                      placeholder="Current state"
                    />
                  </div>

                  <div>
                    <Label htmlFor="city">Current City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      placeholder="Current city"
                    />
                  </div>

                  <div>
                    <Label htmlFor="native_state">Native State *</Label>
                    <Select 
                      value={formData.native_state}
                      onValueChange={(value) => handleInputChange("native_state", value)}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select native state" />
                      </SelectTrigger>
                      <SelectContent>
                        {indianStates.map(state => (
                          <SelectItem key={state.id} value={state.name}>{state.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="native_city">Native City</Label>
                    <Input
                      id="native_city"
                      value={formData.native_city}
                      onChange={(e) => handleInputChange("native_city", e.target.value)}
                      placeholder="Native city"
                    />
                  </div>
                </div>
              </div>

              {/* Lifestyle */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Lifestyle & Habits</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="food_preference">Diet</Label>
                    <Select 
                      value={formData.food_preference}
                      onValueChange={(value) => handleInputChange("food_preference", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vegetarian">Vegetarian</SelectItem>
                        <SelectItem value="non_vegetarian">Non-Vegetarian</SelectItem>
                        <SelectItem value="eggetarian">Eggetarian</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="drinking_habit">Drinking</Label>
                    <Select 
                      value={formData.drinking_habit}
                      onValueChange={(value) => handleInputChange("drinking_habit", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No</SelectItem>
                        <SelectItem value="social">Occasionally</SelectItem>
                        <SelectItem value="regular">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="smoking_habit">Smoking</Label>
                    <Select 
                      value={formData.smoking_habit}
                      onValueChange={(value) => handleInputChange("smoking_habit", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No</SelectItem>
                        <SelectItem value="social">Occasionally</SelectItem>
                        <SelectItem value="regular">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Photos */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Photos *</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={photo}
                        alt={`Profile ${index + 1}`}
                        className="w-full h-40 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removePhoto(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  <label className="border-2 border-dashed border-muted-foreground/30 rounded-lg h-40 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={uploadingPhotos}
                    />
                  </label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload clear photos. Inappropriate content will be rejected.
                </p>
              </div>

              {/* About */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">About You & Partner Expectation</h3>
                <div>
                  <Label htmlFor="about">About Me / Hobbies</Label>
                  <Textarea
                    id="about"
                    value={formData.about}
                    onChange={(e) => handleInputChange("about", e.target.value)}
                    placeholder="Tell us about yourself, your interests, what you're looking for in a partner..."
                    rows={5}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="contact_phone">Phone</Label>
                    <Input
                      id="contact_phone"
                      value={formData.contact_phone}
                      onChange={(e) => handleInputChange("contact_phone", e.target.value)}
                      placeholder="+91 9876543210"
                    />
                  </div>

                  <div>
                    <Label htmlFor="contact_email">Email</Label>
                    <Input
                      id="contact_email"
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => handleInputChange("contact_email", e.target.value)}
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <Label htmlFor="contact_whatsapp">WhatsApp</Label>
                    <Input
                      id="contact_whatsapp"
                      value={formData.contact_whatsapp}
                      onChange={(e) => handleInputChange("contact_whatsapp", e.target.value)}
                      placeholder="+91 9876543210"
                    />
                  </div>
                </div>
              </div>

              <div className={editingProfileId ? "flex gap-4" : ""}>
                {editingProfileId && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full py-6 text-lg"
                    onClick={() => navigate(`/profile/${editingProfileId}`)}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity text-white py-6 text-lg"
                  disabled={loading || uploadingPhotos}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      {editingProfileId ? 'Updating Profile...' : 'Creating Profile...'}
                    </>
                  ) : (
                    editingProfileId ? 'Update Profile' : 'Create Profile'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
