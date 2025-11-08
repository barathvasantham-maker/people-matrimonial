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
import { Loader2, Upload, X, ArrowLeft } from "lucide-react";

export default function CreateProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [familyMembers, setFamilyMembers] = useState<Array<{ relation: string; occupation: string; marital_status: string }>>([]);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [formData, setFormData] = useState({
    gender: "",
    date_of_birth: "",
    height_cm: "",
    marital_status: "",
    children_status: "none",
    education: "",
    profession: "",
    income_range: "",
    assets: "",
    religion: "",
    caste: "",
    mother_tongue: "",
    native_city: "",
    native_state: "",
    city: "",
    state: "",
    country: "IN",
    smoking_habit: "none",
    drinking_habit: "none",
    food_preference: "vegetarian",
    about: "",
    contact_phone: "",
    contact_email: "",
    contact_whatsapp: "",
  });

  // Load existing profile if editing
  useEffect(() => {
    const profileId = location.state?.profileId;
    if (profileId && user) {
      setEditingProfileId(profileId);
      loadProfile(profileId);
    } else {
      setLoadingProfile(false);
    }
  }, [location.state, user]);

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
          gender: data.gender || "",
          date_of_birth: data.date_of_birth || "",
          height_cm: data.height_cm?.toString() || "",
          marital_status: data.marital_status || "",
          children_status: data.children_status || "none",
          education: data.education || "",
          profession: data.profession || "",
          income_range: data.income_range || "",
          assets: data.assets || "",
          religion: data.religion || "",
          caste: data.caste || "",
          mother_tongue: data.mother_tongue || "",
          native_city: data.native_city || "",
          native_state: data.native_state || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "IN",
          smoking_habit: data.smoking_habit || "none",
          drinking_habit: data.drinking_habit || "none",
          food_preference: data.food_preference || "vegetarian",
          about: data.about || "",
          contact_phone: data.contact_phone || "",
          contact_email: data.contact_email || "",
          contact_whatsapp: data.contact_whatsapp || "",
        });
        setPhotos(data.photos || []);
        const familyDetailsArray = Array.isArray(data.family_details) 
          ? data.family_details as Array<{ relation: string; occupation: string; marital_status: string }>
          : [];
        setFamilyMembers(familyDetailsArray);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to load profile");
      navigate('/dashboard');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Basic validation
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name} is not an image file`);
          continue;
        }

        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is too large (max 5MB)`);
          continue;
        }

        // Upload to Supabase storage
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

  const addFamilyMember = () => {
    setFamilyMembers(prev => [...prev, { relation: "", occupation: "", marital_status: "unmarried" }]);
  };

  const updateFamilyMember = (index: number, field: string, value: string) => {
    setFamilyMembers(prev => prev.map((member, i) => 
      i === index ? { ...member, [field]: value } : member
    ));
  };

  const removeFamilyMember = (index: number) => {
    setFamilyMembers(prev => prev.filter((_, i) => i !== index));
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

    // Validate marital status to match backend enum
    const allowedMarital = ["never_married", "divorced", "widowed", "separated"] as const;
    if (!allowedMarital.includes(formData.marital_status as any)) {
      toast.error("Please select a valid marital status");
      return;
    }

    setLoading(true);
    try {
      const profileData = {
        owner_user_id: user.id,
        gender: formData.gender as any,
        date_of_birth: formData.date_of_birth,
        height_cm: formData.height_cm ? parseInt(formData.height_cm) : null,
        marital_status: formData.marital_status as any,
        children_status: formData.children_status as any,
        education: formData.education,
        profession: formData.profession,
        income_range: formData.income_range,
        assets: formData.assets,
        religion: formData.religion,
        caste: formData.caste,
        mother_tongue: formData.mother_tongue,
        native_city: formData.native_city,
        native_state: formData.native_state,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        smoking_habit: formData.smoking_habit as any,
        drinking_habit: formData.drinking_habit as any,
        food_preference: formData.food_preference as any,
        about: formData.about,
        photos: photos,
        family_members: familyMembers.length,
        family_details: familyMembers,
        contact_phone: formData.contact_phone,
        contact_email: formData.contact_email,
        contact_whatsapp: formData.contact_whatsapp,
        status: 'draft' as const,
        privacy: 'public' as const,
      };

      if (editingProfileId) {
        // Update existing profile
        const { error } = await supabase
          .from("profiles")
          .update(profileData)
          .eq('id', editingProfileId)
          .eq('owner_user_id', user.id);

        if (error) throw error;
        toast.success("Profile updated successfully!");
      } else {
        // Create new profile
        const { error } = await supabase
          .from("profiles")
          .insert(profileData);

        if (error) throw error;
        toast.success("Profile created successfully!");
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
            <p className="text-muted-foreground mt-2">{editingProfileId ? 'Update your details' : 'Share your details to find your perfect match'}</p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              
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

                  <div>
                    <Label htmlFor="children_status">Children</Label>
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
                </div>
              </div>

              {/* Professional Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Professional Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="education">Education/Qualification</Label>
                    <Input
                      id="education"
                      value={formData.education}
                      onChange={(e) => handleInputChange("education", e.target.value)}
                      placeholder="e.g., B.Tech, MBA"
                    />
                  </div>

                  <div>
                    <Label htmlFor="profession">Occupation</Label>
                    <Input
                      id="profession"
                      value={formData.profession}
                      onChange={(e) => handleInputChange("profession", e.target.value)}
                      placeholder="e.g., Software Engineer"
                    />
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
                        <SelectItem value="0-3">₹0 - 3 Lakhs</SelectItem>
                        <SelectItem value="3-5">₹3 - 5 Lakhs</SelectItem>
                        <SelectItem value="5-10">₹5 - 10 Lakhs</SelectItem>
                        <SelectItem value="10-20">₹10 - 20 Lakhs</SelectItem>
                        <SelectItem value="20+">₹20+ Lakhs</SelectItem>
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
                <h3 className="text-xl font-semibold text-primary">Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="native_city">Native City</Label>
                    <Input
                      id="native_city"
                      value={formData.native_city}
                      onChange={(e) => handleInputChange("native_city", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="native_state">Native State</Label>
                    <Input
                      id="native_state"
                      value={formData.native_state}
                      onChange={(e) => handleInputChange("native_state", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="city">Current City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="state">Current State</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Cultural Background */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Cultural Background</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="religion">Religion</Label>
                    <Input
                      id="religion"
                      value={formData.religion}
                      onChange={(e) => handleInputChange("religion", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="caste">Caste/Community</Label>
                    <Input
                      id="caste"
                      value={formData.caste}
                      onChange={(e) => handleInputChange("caste", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="mother_tongue">Mother Tongue</Label>
                    <Input
                      id="mother_tongue"
                      value={formData.mother_tongue}
                      onChange={(e) => handleInputChange("mother_tongue", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Lifestyle */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary">Lifestyle & Habits</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="smoking_habit">Smoking</Label>
                    <Select 
                      value={formData.smoking_habit}
                      onValueChange={(value) => handleInputChange("smoking_habit", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Non-Smoker</SelectItem>
                        <SelectItem value="social">Social Smoker</SelectItem>
                        <SelectItem value="regular">Regular Smoker</SelectItem>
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
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Non-Drinker</SelectItem>
                        <SelectItem value="social">Social Drinker</SelectItem>
                        <SelectItem value="regular">Regular Drinker</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="food_preference">Food Preference</Label>
                    <Select 
                      value={formData.food_preference}
                      onValueChange={(value) => handleInputChange("food_preference", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vegetarian">Vegetarian</SelectItem>
                        <SelectItem value="non_vegetarian">Non-Vegetarian</SelectItem>
                        <SelectItem value="eggetarian">Eggetarian</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Family Details */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-primary">Family Details</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addFamilyMember}>
                    Add Member
                  </Button>
                </div>
                
                {familyMembers.map((member, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                      <div>
                        <Label>Relation</Label>
                        <Input
                          value={member.relation}
                          onChange={(e) => updateFamilyMember(index, "relation", e.target.value)}
                          placeholder="e.g., Father, Mother"
                        />
                      </div>
                      <div>
                        <Label>Occupation</Label>
                        <Input
                          value={member.occupation}
                          onChange={(e) => updateFamilyMember(index, "occupation", e.target.value)}
                          placeholder="e.g., Business"
                        />
                      </div>
                      <div>
                        <Label>Status</Label>
                        <Select
                          value={member.marital_status}
                          onValueChange={(value) => updateFamilyMember(index, "marital_status", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="married">Married</SelectItem>
                            <SelectItem value="unmarried">Unmarried</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => removeFamilyMember(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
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
                <h3 className="text-xl font-semibold text-primary">About You</h3>
                <Textarea
                  value={formData.about}
                  onChange={(e) => handleInputChange("about", e.target.value)}
                  placeholder="Tell us about yourself, your interests, what you're looking for..."
                  rows={5}
                />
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
