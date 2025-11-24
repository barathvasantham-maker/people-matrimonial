import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Heart, Shield, Users, CheckCircle2, Lock, UserCheck, Globe, Star, CreditCard, UserPlus, MessageCircle, Smartphone, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '@/components/Logo';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
const Index = () => {
  const navigate = useNavigate();
  const [quickRegForm, setQuickRegForm] = useState({
    profileFor: '',
    name: '',
    gender: '',
    age: '',
    religion: '',
    caste: ''
  });
  
  const [religions, setReligions] = useState<Array<{ id: string; name: string }>>([]);
  const [castes, setCastes] = useState<Array<{ id: string; name: string }>>([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  useEffect(() => {
    fetchReligions();
  }, []);

  useEffect(() => {
    if (quickRegForm.religion) {
      fetchCastes(quickRegForm.religion);
    }
  }, [quickRegForm.religion]);

  const fetchReligions = async () => {
    const { data } = await supabase
      .from('religions_new')
      .select('id, name')
      .eq('is_active', true)
      .order('name');
    if (data) setReligions(data);
  };

  const fetchCastes = async (religionId: string) => {
    const { data } = await supabase
      .from('castes')
      .select('id, name')
      .eq('religion_id', religionId)
      .eq('is_active', true)
      .order('name');
    if (data) setCastes(data);
  };

  const handleQuickRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/profile/create', { state: { quickRegData: quickRegForm } });
  };

  const successStories = [
    {
      couple: "Rajesh & Priya",
      location: "Mumbai, Maharashtra",
      story: "Found our perfect match through People Matrimonial. The verification process made us feel secure and confident.",
      image: "👫"
    },
    {
      couple: "Arjun & Meera",
      location: "Bangalore, Karnataka",
      story: "After months of searching, we found each other here. Best decision we ever made!",
      image: "💑"
    },
    {
      couple: "Vikram & Anjali",
      location: "Delhi, NCR",
      story: "The horoscope matching feature helped us find our perfect compatibility. Happily married now!",
      image: "👨‍👩‍👧"
    }
  ];

  const nextStory = () => {
    setCurrentStoryIndex((prev) => (prev + 1) % successStories.length);
  };

  const prevStory = () => {
    setCurrentStoryIndex((prev) => (prev - 1 + successStories.length) % successStories.length);
  };
  const features = [{
    icon: Lock,
    title: "Privacy & Security",
    description: "Your photos are protected with advanced privacy controls. Share only when you're ready."
  }, {
    icon: UserCheck,
    title: "Verified Agents",
    description: "Work with KYC-verified matchmaking agents who understand your preferences."
  }, {
    icon: CreditCard,
    title: "Pay Per Contact",
    description: "Pay only ₹99 when you unlock a profile's contact details. No subscription needed."
  }, {
    icon: Shield,
    title: "100% Safe",
    description: "Complete data protection with secure payment processing and fraud prevention."
  }, {
    icon: Star,
    title: "Horoscope Matching",
    description: "Traditional compatibility checks integrated for those who value it."
  }, {
    icon: Globe,
    title: "Multi-Language",
    description: "Available in multiple Indian languages for your comfort and convenience."
  }];
  return <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Logo to="/" />
          
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/auth/signup" className="text-sm font-medium hover:text-primary transition-colors">
              Register
            </Link>
            <Link to="/search" className="text-sm font-medium hover:text-primary transition-colors">
              Search
            </Link>
            <Link to="#help" className="text-sm font-medium hover:text-primary transition-colors">
              Help
            </Link>
            <Link to="/auth/signin" className="text-sm font-medium hover:text-primary transition-colors">
              Login
            </Link>
          </nav>

          <div className="flex md:hidden items-center gap-2">
            <Link to="/auth/signin">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link to="/auth/signup">
              <Button size="sm" className="bg-primary text-primary-foreground">
                Register
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-muted/30 to-background py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Left Side */}
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-primary leading-tight">
                Find Your Perfect Life Partner with People Matrimonial
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground flex flex-wrap gap-2 md:gap-4 items-center">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  Verified profiles
                </span>
                <span>·</span>
                <span className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  India & NRIs
                </span>
                <span>·</span>
                <span className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Trusted matches
                </span>
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                <Link to="/auth/signup">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg">
                    Register Free
                  </Button>
                </Link>
                <Link to="/auth/signin">
                  <Button size="lg" variant="outline" className="border-2">
                    Login
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Side - Quick Registration Form */}
            <div className="bg-card border-2 border-primary/20 rounded-2xl p-6 md:p-8 shadow-2xl animate-fade-in">
              <h3 className="text-2xl font-bold text-primary mb-6">Quick Registration</h3>
              <form onSubmit={handleQuickRegSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="profileFor">Profile for</Label>
                  <Select 
                    value={quickRegForm.profileFor} 
                    onValueChange={(value) => setQuickRegForm(prev => ({ ...prev, profileFor: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Myself">Myself</SelectItem>
                      <SelectItem value="Son">Son</SelectItem>
                      <SelectItem value="Daughter">Daughter</SelectItem>
                      <SelectItem value="Brother">Brother</SelectItem>
                      <SelectItem value="Sister">Sister</SelectItem>
                      <SelectItem value="Relative">Relative</SelectItem>
                      <SelectItem value="Friend">Friend</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input 
                    id="name"
                    value={quickRegForm.name}
                    onChange={(e) => setQuickRegForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select 
                      value={quickRegForm.gender}
                      onValueChange={(value) => setQuickRegForm(prev => ({ ...prev, gender: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input 
                      id="age"
                      type="number"
                      value={quickRegForm.age}
                      onChange={(e) => setQuickRegForm(prev => ({ ...prev, age: e.target.value }))}
                      placeholder="Age"
                      min="18"
                      max="100"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="religion">Religion</Label>
                  <Select 
                    value={quickRegForm.religion}
                    onValueChange={(value) => setQuickRegForm(prev => ({ ...prev, religion: value, caste: '' }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select religion" />
                    </SelectTrigger>
                    <SelectContent>
                      {religions.map(religion => (
                        <SelectItem key={religion.id} value={religion.id}>
                          {religion.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="caste">Caste</Label>
                  <Select 
                    value={quickRegForm.caste}
                    onValueChange={(value) => setQuickRegForm(prev => ({ ...prev, caste: value }))}
                    disabled={!quickRegForm.religion}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select caste" />
                    </SelectTrigger>
                    <SelectContent>
                      {castes.map(caste => (
                        <SelectItem key={caste.id} value={caste.id}>
                          {caste.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" size="lg">
                  Start Registration
                </Button>
              </form>
            </div>
          </div>

          {/* Key Stats - Below Hero */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mt-12 md:mt-16">
            <div className="bg-card rounded-xl p-4 md:p-6 text-center shadow-md border hover:shadow-lg transition-shadow">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">50,000+</div>
              <div className="text-sm md:text-base text-muted-foreground">Active Profiles</div>
            </div>
            <div className="bg-card rounded-xl p-4 md:p-6 text-center shadow-md border hover:shadow-lg transition-shadow">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">10,000+</div>
              <div className="text-sm md:text-base text-muted-foreground">Success Stories</div>
            </div>
            <div className="bg-card rounded-xl p-4 md:p-6 text-center shadow-md border hover:shadow-lg transition-shadow">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">100%</div>
              <div className="text-sm md:text-base text-muted-foreground">Secure & Private</div>
            </div>
            <div className="bg-card rounded-xl p-4 md:p-6 text-center shadow-md border hover:shadow-lg transition-shadow">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">24/7</div>
              <div className="text-sm md:text-base text-muted-foreground">Support Available</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold text-primary">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple 3-step process to find your perfect match
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-card rounded-2xl p-8 text-center space-y-4 shadow-lg border hover:shadow-xl transition-shadow">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center text-3xl font-bold mx-auto shadow-lg">
                1
              </div>
              <UserPlus className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-xl font-semibold">Create Your Profile</h3>
              <p className="text-muted-foreground">Register for free and create a detailed profile with photos. Complete verification for better matches.</p>
            </div>

            <div className="bg-card rounded-2xl p-8 text-center space-y-4 shadow-lg border hover:shadow-xl transition-shadow">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center text-3xl font-bold mx-auto shadow-lg">
                2
              </div>
              <Search className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-xl font-semibold">Get Matches</h3>
              <p className="text-muted-foreground">Browse verified profiles based on your preferences. Use advanced filters to find compatible matches.</p>
            </div>

            <div className="bg-card rounded-2xl p-8 text-center space-y-4 shadow-lg border hover:shadow-xl transition-shadow">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center text-3xl font-bold mx-auto shadow-lg">
                3
              </div>
              <MessageCircle className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-xl font-semibold">Connect & Proceed</h3>
              <p className="text-muted-foreground">Send interests, unlock contacts for ₹99, and start chatting with your potential life partner.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Success Stories */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold text-primary">
              Success Stories
            </h2>
            <p className="text-lg text-muted-foreground">
              Real couples who found their perfect match through People Matrimonial
            </p>
          </div>

          <div className="max-w-4xl mx-auto relative">
            <div className="bg-card rounded-2xl p-8 md:p-12 shadow-xl border">
              <div className="text-center space-y-6">
                <div className="text-6xl md:text-8xl">{successStories[currentStoryIndex].image}</div>
                <h3 className="text-2xl md:text-3xl font-bold text-primary">
                  {successStories[currentStoryIndex].couple}
                </h3>
                <p className="text-muted-foreground font-medium">
                  {successStories[currentStoryIndex].location}
                </p>
                <p className="text-lg text-foreground italic max-w-2xl mx-auto">
                  "{successStories[currentStoryIndex].story}"
                </p>
              </div>
            </div>

            {/* Carousel Controls */}
            <div className="flex justify-center items-center gap-4 mt-8">
              <Button
                variant="outline"
                size="icon"
                onClick={prevStory}
                className="rounded-full"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <div className="flex gap-2">
                {successStories.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentStoryIndex(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentStoryIndex ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={nextStory}
                className="rounded-full"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            <div className="text-center mt-8">
              <Link to="#" className="text-primary hover:underline font-medium">
                View all success stories →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* App Download Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Smartphone className="h-20 w-20 text-primary mx-auto" />
            <h2 className="text-3xl md:text-5xl font-bold text-primary">
              Use People Matrimonial on the Go
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground">
              Our mobile app is coming soon! Get notified when it launches.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <button className="bg-card hover:bg-muted transition-colors px-8 py-4 rounded-xl shadow-lg border flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center text-white font-bold">
                  P
                </div>
                <div className="text-left">
                  <div className="text-xs text-muted-foreground">GET IT ON</div>
                  <div className="text-lg font-semibold">Google Play</div>
                </div>
              </button>
              
              <button className="bg-card hover:bg-muted transition-colors px-8 py-4 rounded-xl shadow-lg border flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center text-white font-bold">
                  A
                </div>
                <div className="text-left">
                  <div className="text-xs text-muted-foreground">Download on the</div>
                  <div className="text-lg font-semibold">App Store</div>
                </div>
              </button>
            </div>

            <p className="text-sm text-muted-foreground italic">
              * App coming soon - use our website for full access now
            </p>
          </div>
        </div>
      </section>

      <footer className="bg-card border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {/* Company Info */}
            <div className="col-span-2 md:col-span-1 space-y-4">
              <Logo showText={false} size="sm" to="/" />
              <p className="text-sm text-muted-foreground">
                Finding perfect matches with privacy, trust, and transparency.
              </p>
            </div>

            {/* Company Links */}
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-primary transition-colors">About Us</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Careers</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
              </ul>
            </div>

            {/* Help Links */}
            <div>
              <h3 className="font-semibold mb-4" id="help">Help</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-primary transition-colors">FAQ</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Safety Tips</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Support</Link></li>
              </ul>
            </div>

            {/* Legal Links */}
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-primary transition-colors">Terms & Conditions</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Refund Policy</Link></li>
              </ul>
            </div>

            {/* Matrimonial Services */}
            <div>
              <h3 className="font-semibold mb-4">Matrimonial</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/search?religion=hindu" className="hover:text-primary transition-colors">Hindu Matrimonial</Link></li>
                <li><Link to="/search?religion=muslim" className="hover:text-primary transition-colors">Muslim Matrimonial</Link></li>
                <li><Link to="/search?religion=christian" className="hover:text-primary transition-colors">Christian Matrimonial</Link></li>
                <li><Link to="/search?religion=jain" className="hover:text-primary transition-colors">Jain Matrimonial</Link></li>
                <li><Link to="/search?religion=sikh" className="hover:text-primary transition-colors">Sikh Matrimonial</Link></li>
                <li><Link to="/search?religion=buddhist" className="hover:text-primary transition-colors">Buddhist Matrimonial</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 People Matrimonial. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>;
};
export default Index;