import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Heart, Shield, Users, CheckCircle2, Lock, UserCheck, Globe, Star, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import coupleImage from "@/assets/couple-duotone.svg";
import privacyShield from "@/assets/privacy-shield.svg";
const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  const features = [
    {
      icon: Lock,
      title: "Privacy & Security",
      description: "Your photos are protected with advanced privacy controls. Share only when you're ready."
    },
    {
      icon: UserCheck,
      title: "Verified Agents",
      description: "Work with KYC-verified matchmaking agents who understand your preferences."
    },
    {
      icon: CreditCard,
      title: "Pay Per Contact",
      description: "Pay only ₹99 when you unlock a profile's contact details. No subscription needed."
    },
    {
      icon: Shield,
      title: "100% Safe",
      description: "Complete data protection with secure payment processing and fraud prevention."
    },
    {
      icon: Star,
      title: "Horoscope Matching",
      description: "Traditional compatibility checks integrated for those who value it."
    },
    {
      icon: Globe,
      title: "Multi-Language",
      description: "Available in multiple Indian languages for your comfort and convenience."
    }
  ];

  return <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-secondary" />
            <span className="text-xl font-bold text-primary">People Matrimony</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/search" className="text-sm font-medium hover:text-secondary transition-colors">
              Find Partner
            </Link>
            <Link to="#features" className="text-sm font-medium hover:text-secondary transition-colors">
              Features
            </Link>
            <Link to="#" className="text-sm font-medium hover:text-secondary transition-colors">
              Help
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/auth/signin">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/auth/signup">
              <Button size="sm" className="gradient-cta hover:opacity-90 transition-opacity">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero py-20 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent"></div>
        
        <div className="container mx-auto px-4 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-bold text-primary leading-tight">
                  Find Your Perfect Match
                </h1>
                <p className="text-lg md:text-xl text-foreground/80">
                  Pay only when you unlock, guided by verified agents. Privacy-first matrimony for modern India.
                </p>
              </div>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
                <Input
                  type="text"
                  placeholder="Search by city, profession, community..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 bg-card shadow-md"
                />
                <Button type="submit" size="lg" className="gradient-cta hover:opacity-90 transition-opacity">
                  <Search className="h-5 w-5" />
                </Button>
              </form>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4">
                <Link to="/search">
                  <Button size="lg" className="gradient-cta hover:opacity-90 transition-opacity shadow-lg">
                    Start Searching
                  </Button>
                </Link>
                <Link to="/profile/create">
                  <Button size="lg" variant="outline" className="border-2 border-secondary text-secondary hover:bg-secondary/10">
                    Create Free Profile
                  </Button>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
                <div className="text-center space-y-1">
                  <Users className="h-6 w-6 text-secondary mx-auto" />
                  <p className="text-sm font-semibold">10,000+</p>
                  <p className="text-xs text-muted-foreground">Happy Couples</p>
                </div>
                <div className="text-center space-y-1">
                  <CheckCircle2 className="h-6 w-6 text-secondary mx-auto" />
                  <p className="text-sm font-semibold">Verified</p>
                  <p className="text-xs text-muted-foreground">100% Profiles</p>
                </div>
                <div className="text-center space-y-1">
                  <Shield className="h-6 w-6 text-secondary mx-auto" />
                  <p className="text-sm font-semibold">Privacy</p>
                  <p className="text-xs text-muted-foreground">Protected</p>
                </div>
                <div className="text-center space-y-1">
                  <UserCheck className="h-6 w-6 text-secondary mx-auto" />
                  <p className="text-sm font-semibold">KYC</p>
                  <p className="text-xs text-muted-foreground">Verified Agents</p>
                </div>
              </div>
            </div>

            {/* Hero Image */}
            <div className="hidden md:block animate-fade-in">
              <div className="relative">
                <div className="absolute inset-0 bg-secondary/20 blur-3xl rounded-full"></div>
                <img 
                  src={coupleImage} 
                  alt="Find your perfect match" 
                  className="relative z-10 w-full h-auto drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold text-primary">
              Why Choose People Matrimony?
            </h2>
            <p className="text-lg text-muted-foreground">
              Modern matchmaking with traditional values. Security, privacy, and genuine connections.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group bg-card rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-border/50 hover:border-secondary/50"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-secondary/20 to-secondary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground group-hover:text-secondary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold text-primary">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple, secure, and transparent process from start to finish
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-secondary to-primary text-white flex items-center justify-center text-2xl font-bold mx-auto shadow-lg">
                1
              </div>
              <h3 className="text-xl font-semibold">Create Free Profile</h3>
              <p className="text-muted-foreground">Sign up and create your profile with privacy controls. No credit card needed.</p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-secondary to-primary text-white flex items-center justify-center text-2xl font-bold mx-auto shadow-lg">
                2
              </div>
              <h3 className="text-xl font-semibold">Browse & Connect</h3>
              <p className="text-muted-foreground">Search verified profiles. Get help from our network of trusted agents.</p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-secondary to-primary text-white flex items-center justify-center text-2xl font-bold mx-auto shadow-lg">
                3
              </div>
              <h3 className="text-xl font-semibold">Pay to Unlock</h3>
              <p className="text-muted-foreground">Unlock contact details for just ₹99 when you find someone interesting.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary via-secondary to-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0iI2ZmZiIvPjwvc3ZnPg==')]"></div>
        </div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-5xl font-bold text-white">
              Ready to Find Your Life Partner?
            </h2>
            <p className="text-lg md:text-xl text-white/90">
              Join thousands of happy couples who found their perfect match through People Matrimony
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/profile/create">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-xl text-lg px-8">
                  Create Your Profile - It's Free!
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-white/90 text-sm pt-4">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                100% Free to Register
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                No Credit Card Required
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Complete Privacy Control
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Heart className="h-6 w-6 text-secondary" />
                <span className="text-lg font-bold">People Matrimony</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Finding perfect matches with privacy, trust, and transparency.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-secondary transition-colors">About Us</Link></li>
                <li><Link to="#" className="hover:text-secondary transition-colors">Terms of Service</Link></li>
                <li><Link to="#" className="hover:text-secondary transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-secondary transition-colors">FAQ</Link></li>
                <li><Link to="#" className="hover:text-secondary transition-colors">Help Center</Link></li>
                <li><Link to="#" className="hover:text-secondary transition-colors">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">For Partners</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/agent/home" className="hover:text-secondary transition-colors">Become an Agent</Link></li>
                <li><Link to="#" className="hover:text-secondary transition-colors">Agent Login</Link></li>
                <li><Link to="#" className="hover:text-secondary transition-colors">Success Stories</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 People Matrimony. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>;
};
export default Index;