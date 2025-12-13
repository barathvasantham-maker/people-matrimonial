import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import Logo from '@/components/Logo';

// Import step components
import { StepIndicator } from '@/components/registration/StepIndicator';
import { Step1BasicInfo } from '@/components/registration/Step1BasicInfo';
import { Step2Religion } from '@/components/registration/Step2Religion';
import { Step3Personal } from '@/components/registration/Step3Personal';
import { Step4Education } from '@/components/registration/Step4Education';
import { Step5Location } from '@/components/registration/Step5Location';
import { Step6Family } from '@/components/registration/Step6Family';
import { Step7Lifestyle } from '@/components/registration/Step7Lifestyle';
import { Step8Horoscope } from '@/components/registration/Step8Horoscope';
import { Step9PhotosReview } from '@/components/registration/Step9PhotosReview';

const STEP_NAMES = [
  'Basic Info',
  'Religion & Caste',
  'Personal Details',
  'Education & Work',
  'Location',
  'Family',
  'Lifestyle',
  'Horoscope',
  'Photos & Review'
];

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const [profilePhotoIndex, setProfilePhotoIndex] = useState(0);
  const [religions, setReligions] = useState<Array<{ id: string; name: string }>>([]);

  const [formData, setFormData] = useState({
    // Step 1 - Basic Info
    profile_created_by: '',
    full_name: '',
    gender: '',
    date_of_birth: '',
    mobile: '',
    country_code: '+91',
    email: '',
    password: '',
    confirm_password: '',

    // Step 2 - Religion
    religion_id: null as string | null,
    caste_id: null as string | null,
    sub_caste_id: null as string | null,
    muslim_subdivision_id: null as string | null,
    christian_denomination_id: null as string | null,
    jain_subcaste_id: null as string | null,
    parsi_jewish_id: null as string | null,
    willing_inter_community: false,

    // Step 3 - Personal
    marital_status: '',
    children_status: 'none',
    children_living_with: null as string | null,
    height_cm: null as number | null,
    body_type: '',
    complexion: '',
    mother_tongue_id: null as string | null,
    physical_condition: 'Normal',

    // Step 4 - Education
    education_id: null as string | null,
    education_name: '',
    additional_education_details: '',
    employment_type: '',
    occupation_id: null as string | null,
    occupation_name: '',
    occupation_details: '',
    annual_income_range: '',
    income_currency: 'INR',

    // Step 5 - Location
    country_id: null as string | null,
    state_id: null as string | null,
    district_id: null as string | null,
    city: '',
    citizenship: '',
    residential_status: '',

    // Step 6 - Family
    family_type: '',
    family_status: '',
    family_values: '',
    father_occupation: '',
    mother_occupation: '',
    brothers_married: 0,
    brothers_unmarried: 0,
    sisters_married: 0,
    sisters_unmarried: 0,

    // Step 7 - Lifestyle
    food_preference: 'vegetarian',
    smoking_habit: 'none',
    drinking_habit: 'none',

    // Step 8 - Horoscope
    rasi_id: null as string | null,
    nakshatra_id: null as string | null,
    gothram: '',
    dosham_id: null as string | null,
    astrology_chart_url: null as string | null,

    // Step 9 - Review
    accept_terms: false
  });

  // Pre-fill from quick registration if available
  useEffect(() => {
    const quickRegData = location.state?.quickRegData;
    if (quickRegData) {
      setFormData(prev => ({
        ...prev,
        profile_created_by: quickRegData.profileFor || '',
        full_name: quickRegData.name || '',
        gender: quickRegData.gender || '',
        religion_id: quickRegData.religion || null,
        caste_id: quickRegData.caste || null,
        date_of_birth: quickRegData.age ? 
          new Date(new Date().getFullYear() - parseInt(quickRegData.age), 0, 1).toISOString().split('T')[0] : ''
      }));
    }
  }, [location]);

  useEffect(() => {
    fetchReligions();
  }, []);

  const fetchReligions = async () => {
    const { data } = await supabase
      .from('religions_new')
      .select('id, name')
      .eq('is_active', true);
    if (data) setReligions(data);
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 0: // Basic Info
        if (!formData.profile_created_by) newErrors.profile_created_by = 'Required';
        if (!formData.full_name) newErrors.full_name = 'Required';
        if (!formData.gender) newErrors.gender = 'Required';
        if (!formData.date_of_birth) newErrors.date_of_birth = 'Required';
        if (!formData.mobile || formData.mobile.length < 10) newErrors.mobile = 'Valid mobile number required';
        if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Valid email required';
        if (!formData.password || formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (formData.password !== formData.confirm_password) newErrors.confirm_password = 'Passwords do not match';
        break;

      case 1: // Religion
        if (!formData.religion_id) newErrors.religion_id = 'Required';
        const selectedReligion = religions.find(r => r.id === formData.religion_id);
        if (selectedReligion?.name === 'Hindu' && !formData.caste_id) newErrors.caste_id = 'Required';
        if (selectedReligion?.name === 'Muslim' && !formData.muslim_subdivision_id) newErrors.muslim_subdivision_id = 'Required';
        if (selectedReligion?.name === 'Christian' && !formData.christian_denomination_id) newErrors.christian_denomination_id = 'Required';
        if (selectedReligion?.name === 'Jain' && !formData.jain_subcaste_id) newErrors.jain_subcaste_id = 'Required';
        if ((selectedReligion?.name === 'Parsi' || selectedReligion?.name === 'Jewish') && !formData.parsi_jewish_id) newErrors.parsi_jewish_id = 'Required';
        break;

      case 2: // Personal
        if (!formData.marital_status) newErrors.marital_status = 'Required';
        if (!formData.height_cm) newErrors.height_cm = 'Required';
        if (!formData.mother_tongue_id) newErrors.mother_tongue_id = 'Required';
        if (!formData.physical_condition) newErrors.physical_condition = 'Required';
        break;

      case 3: // Education
        if (!formData.education_id) newErrors.education_id = 'Required';
        if (!formData.employment_type) newErrors.employment_type = 'Required';
        if (!formData.occupation_id) newErrors.occupation_id = 'Required';
        if (!formData.annual_income_range) newErrors.annual_income_range = 'Required';
        break;

      case 4: // Location
        if (!formData.country_id) newErrors.country_id = 'Required';
        if (!formData.state_id) newErrors.state_id = 'Required';
        if (!formData.city) newErrors.city = 'Required';
        break;

      case 5: // Family
        if (!formData.family_type) newErrors.family_type = 'Required';
        if (!formData.family_status) newErrors.family_status = 'Required';
        if (!formData.family_values) newErrors.family_values = 'Required';
        break;

      case 6: // Lifestyle
        if (!formData.food_preference) newErrors.food_preference = 'Required';
        if (!formData.smoking_habit) newErrors.smoking_habit = 'Required';
        if (!formData.drinking_habit) newErrors.drinking_habit = 'Required';
        break;

      case 7: // Horoscope (only for Hindus)
        // Optional step, no validation
        break;

      case 8: // Photos & Review
        if (photos.length < 3) newErrors.photos = 'Please upload at least 3 photos';
        if (!formData.accept_terms) newErrors.accept_terms = 'You must accept the terms and conditions';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      // Check if we should skip horoscope step
      const selectedReligion = religions.find(r => r.id === formData.religion_id);
      if (currentStep === 6 && selectedReligion?.name !== 'Hindu') {
        setCurrentStep(8); // Skip horoscope step
      } else {
        setCurrentStep(prev => prev + 1);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    // Check if we should skip horoscope step when going back
    const selectedReligion = religions.find(r => r.id === formData.religion_id);
    if (currentStep === 8 && selectedReligion?.name !== 'Hindu') {
      setCurrentStep(6); // Skip horoscope step
    } else {
      setCurrentStep(prev => prev - 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    setLoading(true);
    try {
      // 1. Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            full_name: formData.full_name
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user account');

      // 2. Create profile
      const profileData = {
        owner_user_id: authData.user.id,
        profile_created_by: formData.profile_created_by,
        full_name: formData.full_name,
        gender: formData.gender as 'male' | 'female',
        date_of_birth: formData.date_of_birth,
        marital_status: formData.marital_status as any,
        children_status: formData.children_status as any,
        children_living_with: formData.children_living_with,
        height_cm: formData.height_cm,
        body_type: formData.body_type,
        complexion: formData.complexion,
        physical_condition: formData.physical_condition,
        mother_tongue_id: formData.mother_tongue_id,
        
        // Religion & Caste
        religion_id: formData.religion_id,
        caste_id: formData.caste_id,
        sub_caste_id: formData.sub_caste_id,
        muslim_subdivision_id: formData.muslim_subdivision_id,
        christian_denomination_id: formData.christian_denomination_id,
        jain_subcaste_id: formData.jain_subcaste_id,
        parsi_jewish_id: formData.parsi_jewish_id,
        willing_inter_community: formData.willing_inter_community,
        
        // Education & Work
        education_id: formData.education_id,
        education_name: formData.education_name,
        additional_education_details: formData.additional_education_details,
        employment_type: formData.employment_type,
        occupation_id: formData.occupation_id,
        occupation_name: formData.occupation_name,
        occupation_details: formData.occupation_details,
        annual_income_range: formData.annual_income_range,
        income_currency: formData.income_currency,
        
        // Location
        country_id: formData.country_id,
        state_id: formData.state_id,
        district_id: formData.district_id,
        city: formData.city,
        citizenship: formData.citizenship,
        residential_status: formData.residential_status,
        
        // Family
        family_type: formData.family_type,
        family_status: formData.family_status,
        family_values: formData.family_values,
        father_occupation: formData.father_occupation,
        mother_occupation: formData.mother_occupation,
        brothers_married: formData.brothers_married,
        brothers_unmarried: formData.brothers_unmarried,
        sisters_married: formData.sisters_married,
        sisters_unmarried: formData.sisters_unmarried,
        
        // Lifestyle
        food_preference: formData.food_preference as any,
        smoking_habit: formData.smoking_habit as any,
        drinking_habit: formData.drinking_habit as any,
        
        // Horoscope (if Hindu)
        rasi_id: formData.rasi_id,
        nakshatra_id: formData.nakshatra_id,
        gothram: formData.gothram,
        dosham_id: formData.dosham_id,
        astrology_chart_url: formData.astrology_chart_url,
        
        // Photos
        photos: photos,
        
        // Contact (store for later use)
        contact_phone: formData.mobile,
        contact_email: formData.email,
        
        // Status
        status: 'draft' as any, // Will be activated after review
        privacy: 'public' as any
      };

      const { error: profileError } = await supabase
        .from('profiles')
        .insert([profileData]);

      if (profileError) throw profileError;

      toast.success('Profile created successfully! Please check your email to verify your account.');
      
      // Navigate to sign-in page
      setTimeout(() => {
        navigate('/auth/signin');
      }, 2000);

    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Failed to create profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedReligion = religions.find(r => r.id === formData.religion_id);
  const isHindu = selectedReligion?.name === 'Hindu';

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <Step1BasicInfo formData={formData} onChange={handleChange} errors={errors} />;
      case 1:
        return <Step2Religion formData={formData} onChange={handleChange} errors={errors} />;
      case 2:
        return <Step3Personal formData={formData} onChange={handleChange} errors={errors} />;
      case 3:
        return <Step4Education formData={formData} onChange={handleChange} errors={errors} />;
      case 4:
        return <Step5Location formData={formData} onChange={handleChange} errors={errors} />;
      case 5:
        return <Step6Family formData={formData} onChange={handleChange} errors={errors} />;
      case 6:
        return <Step7Lifestyle formData={formData} onChange={handleChange} errors={errors} />;
      case 7:
        return <Step8Horoscope formData={formData} onChange={handleChange} errors={errors} />;
      case 8:
        return (
          <Step9PhotosReview 
            formData={formData} 
            onChange={handleChange} 
            errors={errors}
            photos={photos}
            setPhotos={setPhotos}
            profilePhotoIndex={profilePhotoIndex}
            setProfilePhotoIndex={setProfilePhotoIndex}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Logo to="/" />
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl md:text-3xl text-center">
                Create Your Profile
              </CardTitle>
              <p className="text-center text-muted-foreground">
                Complete all steps to create your matrimonial profile
              </p>
            </CardHeader>

            <CardContent className="space-y-8">
              {/* Progress Indicator */}
              <StepIndicator 
                steps={STEP_NAMES} 
                currentStep={currentStep}
                isHindu={isHindu}
              />

              {/* Current Step Content */}
              <div className="min-h-[400px]">
                {renderStep()}
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 0 || loading}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>

                {currentStep < 8 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={loading}
                  >
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="bg-primary text-primary-foreground"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating Profile...
                      </>
                    ) : (
                      'Create My Profile'
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
