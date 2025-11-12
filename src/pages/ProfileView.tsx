import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/LanguageContext';
import { toast } from 'sonner';
import { ArrowLeft, Heart, Shield, Phone, Mail, Edit, Send, HeartOff } from 'lucide-react';
import LanguageSwitcher from '@/components/LanguageSwitcher';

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
      .from('profiles_safe')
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

  const handleUnlock = async () => {
    if (!user) {
      toast.error(t.messages.pleaseSignIn);
      navigate('/auth/signin');
      return;
    }

    try {
      // Call create-order edge function
      const { data, error } = await supabase.functions.invoke('create-order', {
        body: { profileId: id },
      });

      if (error) throw error;

      if (data.alreadyUnlocked) {
        toast.success('Contact already unlocked!');
        setHasUnlocked(true);
        await fetchProfile();
        return;
      }

      // Initialize Razorpay payment
      const options = {
        key: data.razorpayKey,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: 'People Matrimony',
        description: 'Unlock Contact Details',
        handler: async function (response: any) {
          toast.success(t.messages.paymentSuccessful);
          setHasUnlocked(true);
          await fetchProfile();
        },
        prefill: {
          email: user.email,
        },
        theme: {
          color: '#6366f1',
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      console.error('Unlock error:', error);
      toast.error(error.message || t.errors.paymentFailed);
    }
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
            <Link to="/" className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              People Matrimony
            </Link>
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
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Photos */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="aspect-[3/4] bg-muted rounded-lg overflow-hidden">
                {profile.photos && profile.photos.length > 0 ? (
                  <img
                    src={profile.photos[0]}
                    alt="Profile"
                    className={`w-full h-full object-cover ${
                      profile.privacy === 'blurred' && !hasUnlocked ? 'blur-xl' : ''
                    }`}
                    style={
                      profile.privacy === 'blurred' && !hasUnlocked
                        ? { filter: 'blur(20px)' }
                        : undefined
                    }
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    No photo
                  </div>
                )}
              </div>
              {profile.managed_by_agent_id && (
                <Badge variant="secondary" className="w-full justify-center py-2">
                  <Shield className="h-4 w-4 mr-2" />
                  Managed by Verified Agent
                </Badge>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">
                      {profile.gender === 'male' ? 'Groom' : 'Bride'} Profile
                    </h1>
                    <p className="text-muted-foreground">
                      {calculateAge(profile.date_of_birth)} years • {profile.city}, {profile.state}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {isOwnProfile && (
                      <Button 
                        variant="outline" 
                        onClick={() => navigate('/profile/create', { state: { profileId: profile.id } })}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    )}
                    {!isOwnProfile && (
                      <>
                        <Button 
                          variant={isShortlisted ? "default" : "outline"} 
                          size="icon"
                          onClick={handleShortlist}
                        >
                          {isShortlisted ? <HeartOff className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
                        </Button>
                        
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant={hasInterest ? "secondary" : "default"}
                              disabled={!!hasInterest}
                            >
                              <Send className="h-4 w-4 mr-2" />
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
                      </>
                    )}
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3">Basic Details</h3>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Height</dt>
                        <dd>{profile.height_cm ? `${profile.height_cm} cm` : 'Not specified'}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Marital Status</dt>
                        <dd className="capitalize">{profile.marital_status.replace('_', ' ')}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Mother Tongue</dt>
                        <dd>{profile.mother_tongue || 'Not specified'}</dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Religious Background</h3>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Religion</dt>
                        <dd>{profile.religion || 'Not specified'}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Caste</dt>
                        <dd>{profile.caste || 'Not specified'}</dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Professional Details</h3>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Education</dt>
                        <dd>{profile.education || 'Not specified'}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Profession</dt>
                        <dd>{profile.profession || 'Not specified'}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Income</dt>
                        <dd>{profile.income_range || 'Not specified'}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {profile.about && (
                  <>
                    <Separator className="my-6" />
                    <div>
                      <h3 className="font-semibold mb-3">About</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{profile.about}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Contact Card */}
            <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">Contact Information</h3>
                {profile.contact_phone || profile.contact_email || profile.contact_whatsapp ? (
                  <div className="space-y-3">
                    {profile.contact_phone && (
                      <div className="flex items-center justify-between gap-3 p-3 bg-background rounded-lg">
                        <div className="flex items-center gap-3">
                          <Phone className="h-5 w-5 text-primary" />
                          <div>
                            <div className="text-sm text-muted-foreground">{t.labels.contactPhone}</div>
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
                            <div className="text-sm text-muted-foreground">{t.labels.contactEmail}</div>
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
                            <div className="text-sm text-muted-foreground">{t.labels.contactWhatsapp}</div>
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
                  <div className="text-center py-6">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground mb-4">
                      {t.messages.unlockContactDetails}
                    </p>
                    <div className="text-2xl font-bold text-primary mb-4">₹99</div>
                    <Button size="lg" onClick={handleUnlock} className="w-full">
                      {t.buttons.unlock}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-3">
                      {t.messages.oneTimePayment}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;