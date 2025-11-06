import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Heart, Shield, Users, CheckCircle2, Lock, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };
  return <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">People Matrimony</Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/search" className="text-foreground/80 hover:text-foreground transition-colors">
              Find Partner Here
            </Link>
            <Link to="/pricing" className="text-foreground/80 hover:text-foreground transition-colors">
              Pricing
            </Link>
            <Link to="/help" className="text-foreground/80 hover:text-foreground transition-colors">
              Help
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/auth/signin">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/auth/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.1),transparent_50%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <CheckCircle2 className="h-4 w-4" />
              <span>Trusted by 10,000+ Happy Couples</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Find Your Perfect Life Partner
              <span className="block bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent mt-2">
                Pay Only When You Connect
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              India's most transparent matrimonial platform. No subscriptions, no hidden charges. Connect with verified profiles from our trusted network.
            </p>
            
            {/* Hero Search */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex gap-2 bg-card p-2 rounded-xl shadow-lg border-2 border-primary/20">
                <Input 
                  placeholder="Search by city, profession, religion..." 
                  value={searchQuery} 
                  onChange={e => setSearchQuery(e.target.value)} 
                  className="border-0 focus-visible:ring-0 text-base" 
                />
                <Button type="submit" size="lg" className="px-8">
                  <Search className="h-5 w-5 mr-2" />
                  Search
                </Button>
              </div>
            </form>
            
            {/* Trust Indicators */}
            <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-accent" />
                <span>100% Verified Profiles</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-accent" />
                <span>Privacy Protected</span>
              </div>
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-accent" />
                <span>KYC Approved Agents</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose People Matrimony?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              A transparent, secure platform built for serious individuals seeking genuine connections
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-xl shadow-lg border border-primary/10 hover:border-primary/30 transition-all hover:shadow-xl group">
              <div className="h-14 w-14 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Heart className="h-7 w-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-3">Pay Per Contact</h3>
              <p className="text-muted-foreground leading-relaxed">
                Only pay ₹99 when you unlock a contact. No subscriptions, no hidden charges, no ongoing commitments.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-xl shadow-lg border border-accent/10 hover:border-accent/30 transition-all hover:shadow-xl group">
              <div className="h-14 w-14 bg-gradient-to-br from-accent to-accent/70 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Users className="h-7 w-7 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-3">Verified Agent Network</h3>
              <p className="text-muted-foreground leading-relaxed">
                All profiles managed by our KYC-approved agents. Every member is verified for authenticity and safety.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-xl shadow-lg border border-primary/10 hover:border-primary/30 transition-all hover:shadow-xl group">
              <div className="h-14 w-14 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="h-7 w-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-3">Privacy Guaranteed</h3>
              <p className="text-muted-foreground leading-relaxed">
                Your contact information stays private until you decide to share. You're always in full control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-accent to-primary rounded-2xl opacity-10 blur-xl" />
            <div className="relative bg-gradient-to-br from-primary via-primary/95 to-accent rounded-2xl p-12 border border-primary-foreground/10 shadow-2xl">
              <CheckCircle2 className="h-12 w-12 text-primary-foreground/90 mx-auto mb-4" />
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-primary-foreground">Ready to Find Your Life Partner?</h2>
              <p className="text-xl mb-8 text-primary-foreground/90 max-w-2xl mx-auto">
                Join thousands of verified members who found meaningful connections through our trusted platform
              </p>
              <Link to="/auth/signup">
                <Button size="lg" variant="secondary" className="text-lg px-10 py-6 shadow-lg hover:shadow-xl">
                  Create Your Profile - It's Free!
                </Button>
              </Link>
              <p className="mt-6 text-sm text-primary-foreground/70">
                ✓ Free registration ✓ No credit card required ✓ Complete privacy
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-4">People Matrimony</h3>
              <p className="text-sm text-muted-foreground">
                India's most transparent matrimonial platform
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/legal/terms">Terms</Link></li>
                <li><Link to="/legal/privacy">Privacy</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/help/faq">FAQ</Link></li>
                <li><Link to="/help">Help Center</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Partners</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/agent">Become an Agent</Link></li>
                <li><Link to="/pricing">Pricing</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>© 2025 People Matrimony. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>;
};
export default Index;