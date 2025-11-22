import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/LanguageContext';
import { toast } from 'sonner';
import { 
  ArrowLeft, Heart, Shield, Phone, Mail, Edit, Send, HeartOff, 
  MessageCircle, Ban, CheckCircle, Download, MapPin, Briefcase, 
  GraduationCap, Home, Users
} from 'lucide-react';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Logo from '@/components/Logo';

// Mother Tongue Info Item Component
const MotherTongueInfoItem = ({ profileId, motherTongueId }: { profileId: string; motherTongueId?: string }) => {
  const [motherTongueName, setMotherTongueName] = useState<string>('Not specified');

  useEffect(() => {
    if (motherTongueId) {
      supabase
        .from('mother_tongue_master')
        .select('name')
        .eq('id', motherTongueId)
        .single()
        .then(({ data }) => {
          if (data) setMotherTongueName(data.name);
        });
    }
  }, [motherTongueId]);

  return <InfoItem label="Mother Tongue" value={motherTongueName} />;
};

const ProfileView = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hasUnlocked, setHasUnlocked] = useState(false);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [hasInterest, setHasInterest] = useState<any>(null);
  const [interestMessage, setInterestMessage] = useState('');

  useEffect(() => {
    if (id) {
      fetchProfile();
      if (user) {
        checkUnlockStatus();
        checkIfOwnProfile();
        checkShortlistStatus();
        checkInterestStatus();
      }
    }
  }, [id, user]);

  const checkIfOwnProfile = async () => {
    if (!user || !id) return;
    
    const { data } = await supabase
      .from('profiles')
      .select('owner_user_id')
      .eq('id', id)
      .maybeSingle();
    
    setIsOwnProfile(data?.owner_user_id === user.id);
  };

  const fetchProfile = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (!error && data) {
      setProfile(data);
    } else {
      toast.error('Profile not found');
      navigate('/search');
    }
    setLoading(false);
  };

  const checkUnlockStatus = async () => {
    const { data } = await supabase
      .from('contact_unlocks')
      .select('id')
      .eq('profile_id', id)
      .eq('buyer_user_id', user?.id)
      .eq('status', 'success')
      .maybeSingle();

    setHasUnlocked(!!data);
  };

  const checkShortlistStatus = async () => {
    if (!user || !id) return;
    
    const { data } = await supabase
      .from('shortlists')
      .select('id')
      .eq('user_id', user.id)
      .eq('profile_id', id)
      .maybeSingle();

    setIsShortlisted(!!data);
  };

  const checkInterestStatus = async () => {
    if (!user || !id) return;
    
    const { data } = await supabase
      .from('interests')
      .select('*')
      .eq('sender_user_id', user.id)
      .eq('receiver_profile_id', id)
      .maybeSingle();

    setHasInterest(data);
  };

  const handleShortlist = async () => {
    if (!user) {
      toast.error('Please sign in to shortlist');
      navigate('/auth/signin');
      return;
    }

    if (isShortlisted) {
      const { error } = await supabase
        .from('shortlists')
        .delete()
        .eq('user_id', user.id)
        .eq('profile_id', id);

      if (!error) {
        toast.success('Removed from shortlist');
        setIsShortlisted(false);
      }
    } else {
      const { error } = await supabase
        .from('shortlists')
        .insert({ user_id: user.id, profile_id: id });

      if (!error) {
        toast.success('Added to shortlist');
        setIsShortlisted(true);
      }
    }
  };

  const handleSendInterest = async () => {
    if (!user) {
      toast.error('Please sign in to send interest');
      navigate('/auth/signin');
      return;
    }

    const { error } = await supabase
      .from('interests')
      .insert({
        sender_user_id: user.id,
        receiver_profile_id: id,
        message: interestMessage || null,
      });

    if (!error) {
      toast.success('Interest sent successfully');
      setInterestMessage('');
      checkInterestStatus();
    } else if (error.code === '23505') {
      toast.info('You have already sent interest to this profile');
    } else {
      toast.error('Failed to send interest');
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

  const handleMessage = async () => {
    if (!user) {
      toast.error('Please sign in to message');
      navigate('/auth/signin');
      return;
    }
    
    // Navigate to chat
    navigate(`/chat?profile=${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const age = calculateAge(profile.date_of_birth);
  const isHindu = profile.religion?.toLowerCase() === 'hindu';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Logo to="/" />
          </div>
          <nav className="flex items-center gap-3">
            <LanguageSwitcher />
            {user ? (
              <Link to="/dashboard">
                <Button variant="outline">{t.buttons.dashboard}</Button>
              </Link>
            ) : (
              <Link to="/auth/signin">
                <Button>{t.buttons.signIn}</Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Top Panel */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Profile Photo */}
              <div className="flex-shrink-0">
                <div className="w-48 h-64 rounded-lg overflow-hidden bg-muted">
                  {profile.photos && profile.photos.length > 0 ? (
                    <img
                      src={profile.photos[0]}
                      alt="Profile"
                      className={`w-full h-full object-cover ${
                        profile.privacy === 'blurred' && !hasUnlocked ? 'blur-xl' : ''
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      No photo
                    </div>
                  )}
                </div>
                {profile.managed_by_agent_id && (
                  <Badge variant="secondary" className="mt-2 w-full justify-center">
                    <Shield className="h-3 w-3 mr-1" />
                    Verified Agent
                  </Badge>
                )}
              </div>

              {/* Profile Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h1 className="text-3xl font-bold text-foreground">
                        {profile.gender === 'male' ? 'Groom' : 'Bride'}
                      </h1>
                      {profile.status === 'active' && (
                        <Badge variant="outline" className="bg-green-500/10 text-green-700">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Profile ID: {profile.user_display_id || profile.id.slice(0, 8)}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  {!isOwnProfile && (
                    <div className="flex flex-wrap gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant={hasInterest ? "secondary" : "default"}
                            disabled={!!hasInterest}
                            size="sm"
                          >
                            <Send className="h-4 w-4 mr-1" />
                            {hasInterest ? 'Interest Sent' : 'Send Interest'}
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Send Interest</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 pt-4">
                            <div className="space-y-2">
                              <Label>Add a message (optional)</Label>
                              <Textarea
                                placeholder="I'm interested in knowing you better..."
                                value={interestMessage}
                                onChange={(e) => setInterestMessage(e.target.value)}
                                rows={4}
                              />
                            </div>
                            <Button onClick={handleSendInterest} className="w-full">
                              Send Interest
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button variant="outline" size="sm" onClick={handleMessage}>
                        <MessageCircle className="h-4 w-4 mr-1" />
                        Message
                      </Button>

                      <Button 
                        variant={isShortlisted ? "default" : "outline"} 
                        size="sm"
                        onClick={handleShortlist}
                      >
                        {isShortlisted ? <HeartOff className="h-4 w-4 mr-1" /> : <Heart className="h-4 w-4 mr-1" />}
                        {isShortlisted ? 'Shortlisted' : 'Shortlist'}
                      </Button>

                      <Button variant="ghost" size="sm" className="text-destructive">
                        <Ban className="h-4 w-4 mr-1" />
                        Block
                      </Button>
                    </div>
                  )}

                  {isOwnProfile && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate('/profile/create', { state: { profileId: profile.id } })}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit Profile
                    </Button>
                  )}
                </div>

                {/* Quick Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Age & Height</p>
                    <p className="font-semibold text-foreground">
                      {age} yrs, {profile.height_cm || 'N/A'} cm
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Religion</p>
                    <p className="font-semibold text-foreground truncate">
                      {profile.religion || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Caste</p>
                    <p className="font-semibold text-foreground truncate">
                      {profile.caste || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Location</p>
                    <p className="font-semibold text-foreground truncate flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {profile.city || profile.state || 'Not specified'}
                    </p>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">{profile.education || 'Not specified'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">{profile.profession || 'Not specified'}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs Section */}
        <Tabs defaultValue="about" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-6">
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="family">Family</TabsTrigger>
            <TabsTrigger value="education">Education & Career</TabsTrigger>
            <TabsTrigger value="lifestyle">Lifestyle</TabsTrigger>
            {isHindu && <TabsTrigger value="horoscope">Horoscope</TabsTrigger>}
            <TabsTrigger value="preferences">Partner Preferences</TabsTrigger>
          </TabsList>

          {/* About Tab */}
          <TabsContent value="about">
            <Card>
              <CardContent className="p-6 space-y-6">
                {profile.about && (
                  <div>
                    <h3 className="font-semibold text-lg mb-3">About Myself</h3>
                    <p className="text-muted-foreground leading-relaxed">{profile.about}</p>
                  </div>
                )}

                <Separator />

                <div>
                  <h3 className="font-semibold text-lg mb-4">Basic Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Gender" value={profile.gender} />
                    <InfoItem label="Date of Birth" value={profile.date_of_birth} />
                    <InfoItem label="Age" value={`${age} years`} />
                    <InfoItem label="Height" value={profile.height_cm ? `${profile.height_cm} cm` : 'Not specified'} />
                    <InfoItem label="Marital Status" value={profile.marital_status?.replace('_', ' ')} />
                    <MotherTongueInfoItem profileId={profile.id} motherTongueId={profile.mother_tongue_id} />
                    <InfoItem label="Physical Condition" value={profile.physical_condition} />
                    {profile.children_status && (
                      <InfoItem label="Children Status" value={profile.children_status} />
                    )}
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold text-lg mb-4">Religious Background</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Religion" value={profile.religion} />
                    <InfoItem label="Caste" value={profile.caste} />
                    <InfoItem label="Sub Caste" value={profile.subcaste} />
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold text-lg mb-4">Location</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Country" value={profile.country} />
                    <InfoItem label="State" value={profile.state} />
                    <InfoItem label="City" value={profile.city} />
                    <InfoItem label="Native State" value={profile.native_state} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Family Tab */}
          <TabsContent value="family">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Home className="h-5 w-5" />
                    Family Details
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Living with Family" value={profile.living_with_family ? 'Yes' : 'No'} />
                    <InfoItem label="Family Members" value={profile.family_members} />
                    <InfoItem label="Father's Status" value={profile.father_status} />
                    <InfoItem label="Mother's Status" value={profile.mother_status} />
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Siblings
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Brothers" value={profile.siblings_male || 0} />
                    <InfoItem label="Sisters" value={profile.siblings_female || 0} />
                  </div>
                  {profile.siblings_details && (
                    <div className="mt-4">
                      <p className="text-sm text-muted-foreground">Additional Details:</p>
                      <p className="text-sm mt-1">{JSON.stringify(profile.siblings_details)}</p>
                    </div>
                  )}
                </div>

                {profile.assets && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold text-lg mb-3">Family Assets</h3>
                      <p className="text-muted-foreground">{profile.assets}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Education & Career Tab */}
          <TabsContent value="education">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <GraduationCap className="h-5 w-5" />
                    Education
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Highest Education" value={profile.education} />
                    <InfoItem label="Additional Details" value={profile.additional_education_details} />
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Briefcase className="h-5 w-5" />
                    Career
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Profession" value={profile.profession} />
                    <InfoItem label="Occupation Details" value={profile.occupation_details} />
                    <InfoItem label="Annual Income" value={profile.annual_income_range || profile.income_range} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Lifestyle Tab */}
          <TabsContent value="lifestyle">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-4">Lifestyle & Habits</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem label="Food Preference" value={profile.food_preference} />
                    <InfoItem label="Smoking Habit" value={profile.smoking_habit} />
                    <InfoItem label="Drinking Habit" value={profile.drinking_habit} />
                  </div>
                </div>

                {profile.languages && profile.languages.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold text-lg mb-3">Languages Known</h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.languages.map((lang: string, idx: number) => (
                          <Badge key={idx} variant="secondary">{lang}</Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Horoscope Tab (Hindu only) */}
          {isHindu && (
            <TabsContent value="horoscope">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-4">Horoscope Details</h3>
                    {!hasUnlocked ? (
                      <div className="text-center py-8 bg-muted/30 rounded-lg">
                        <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground mb-4">
                          Unlock contact to view full horoscope details
                        </p>
                        <Button>Unlock for ₹99</Button>
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-2 gap-4">
                        <InfoItem label="Rasi / Moon Sign" value={profile.rassi} />
                        <InfoItem label="Nakshatra / Star" value={profile.nakshatra} />
                        <InfoItem label="Dosham" value={profile.dosham || 'No Dosham'} />
                        {profile.astrology_chart_url && (
                          <div className="col-span-2">
                            <Button variant="outline" className="w-full" asChild>
                              <a href={profile.astrology_chart_url} download target="_blank" rel="noopener noreferrer">
                                <Download className="h-4 w-4 mr-2" />
                                Download Horoscope Chart
                              </a>
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {profile.horoscope_data && (
                    <>
                      <Separator />
                      <div>
                        <h3 className="font-semibold text-lg mb-3">Additional Horoscope Information</h3>
                        <pre className="text-sm text-muted-foreground bg-muted p-4 rounded-lg overflow-auto">
                          {JSON.stringify(profile.horoscope_data, null, 2)}
                        </pre>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Partner Preferences Tab */}
          <TabsContent value="preferences">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-4">Looking For</h3>
                  <p className="text-muted-foreground mb-6">
                    Partner preferences based on this member's profile settings
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <InfoItem 
                      label="Age Range" 
                      value={`${age - 5} - ${age + 5} years`}
                    />
                    <InfoItem 
                      label="Height Range" 
                      value={profile.height_cm ? `${profile.height_cm - 10} - ${profile.height_cm + 10} cm` : 'Not specified'}
                    />
                    <InfoItem label="Religion" value={profile.religion} />
                    <InfoItem label="Caste" value={profile.caste || 'Open to all'} />
                    <InfoItem label="Education" value="Graduate or higher" />
                    <InfoItem label="Profession" value="Well-established career" />
                    <InfoItem label="Location" value={`${profile.state}, ${profile.country}`} />
                    <InfoItem label="Marital Status" value="Unmarried" />
                  </div>

                  <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                    <p className="text-sm text-muted-foreground italic">
                      Note: These are indicative preferences. For detailed partner preferences, 
                      please connect with this member directly.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Contact Information Card */}
        {!isOwnProfile && (
          <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5 mt-6">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Contact Information
              </h3>
              {hasUnlocked && (profile.contact_phone || profile.contact_email || profile.contact_whatsapp) ? (
                <div className="space-y-3">
                  {profile.contact_phone && (
                    <div className="flex items-center justify-between gap-3 p-3 bg-background rounded-lg">
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-primary" />
                        <div>
                          <div className="text-sm text-muted-foreground">Phone</div>
                          <div className="font-medium">{profile.contact_phone}</div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(profile.contact_phone);
                          toast.success('Phone number copied!');
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                  )}
                  {profile.contact_email && (
                    <div className="flex items-center justify-between gap-3 p-3 bg-background rounded-lg">
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-primary" />
                        <div>
                          <div className="text-sm text-muted-foreground">Email</div>
                          <div className="font-medium">{profile.contact_email}</div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(profile.contact_email);
                          toast.success('Email copied!');
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                  )}
                  {profile.contact_whatsapp && (
                    <div className="flex items-center justify-between gap-3 p-3 bg-background rounded-lg">
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-primary" />
                        <div>
                          <div className="text-sm text-muted-foreground">WhatsApp</div>
                          <div className="font-medium">{profile.contact_whatsapp}</div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(profile.contact_whatsapp);
                          toast.success('WhatsApp number copied!');
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Unlock contact details to connect with this profile
                  </p>
                  <div className="text-2xl font-bold text-primary mb-4">₹99</div>
                  <Button size="lg" className="w-full">
                    Unlock Contact Details
                  </Button>
                  <p className="text-xs text-muted-foreground mt-3">
                    One-time payment • Valid for 1 month
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

// Helper component for info items
const InfoItem = ({ label, value }: { label: string; value: any }) => {
  if (!value) return null;
  
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium text-foreground capitalize">
        {typeof value === 'string' ? value.replace(/_/g, ' ') : value}
      </p>
    </div>
  );
};

export default ProfileView;
