import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';

const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  stateCode: z.string().min(1, 'Please select a state'),
  districtCode: z.string().min(1, 'Please select a district'),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

interface LocationMaster {
  id: string;
  state_name: string;
  state_code: string;
  state_type: string;
  district_name: string | null;
  district_short_code: string | null;
}

const SignUp = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [districtCode, setDistrictCode] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [states, setStates] = useState<Array<{ state_code: string; state_name: string; state_type: string }>>([]);
  const [districts, setDistricts] = useState<Array<{ district_short_code: string; district_name: string }>>([]);
  
  const { signUp } = useAuth();
  const navigate = useNavigate();


  // Load unique states on mount
  useEffect(() => {
    loadStates();
  }, []);

  // Load districts when state changes
  useEffect(() => {
    if (stateCode) {
      loadDistricts(stateCode);
    } else {
      setDistricts([]);
      setDistrictCode('');
    }
  }, [stateCode]);

  const loadStates = async () => {
    const { data, error } = await supabase
      .from('locations_master')
      .select('state_code, state_name, state_type')
      .order('state_name');

    if (!error && data) {
      // Get unique states
      const uniqueStates = data.reduce((acc: Array<{ state_code: string; state_name: string; state_type: string }>, curr) => {
        if (!acc.find(s => s.state_code === curr.state_code)) {
          acc.push({
            state_code: curr.state_code,
            state_name: curr.state_name,
            state_type: curr.state_type
          });
        }
        return acc;
      }, []);
      setStates(uniqueStates);
    }
  };

  const loadDistricts = async (state_code: string) => {
    const { data, error } = await supabase
      .from('locations_master')
      .select('district_short_code, district_name')
      .eq('state_code', state_code)
      .not('district_short_code', 'is', null)
      .order('district_name');

    if (!error && data) {
      setDistricts(data as Array<{ district_short_code: string; district_name: string }>);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validated = signUpSchema.parse({ email, password, confirmPassword, stateCode, districtCode });
      
      // First create the auth account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: validated.email,
        password: validated.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`
        }
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          toast.error('This email is already registered. Please sign in instead.');
        } else {
          toast.error(authError.message);
        }
        return;
      }

      if (authData?.user) {
        // Generate user display ID
        const { data: userIdData, error: userIdError } = await supabase
          .rpc('generate_user_display_id', {
            p_state_code: validated.stateCode,
            p_district_code: validated.districtCode
          });

        if (userIdError) {
          console.error('Error generating user ID:', userIdError);
          toast.error('Account created, but failed to generate user ID. Please contact support.');
        } else {
          // Create profile with generated user ID
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              owner_user_id: authData.user.id,
              user_display_id: userIdData as string,
              gender: 'male', // Default, will be updated in profile creation
              date_of_birth: '2000-01-01', // Default, will be updated
              marital_status: 'never_married' // Default
            });

          if (profileError) {
            console.error('Error creating profile:', profileError);
          }
        }
      }

      toast.success('Account created! Please check your email to verify your account.');
      navigate('/auth/signin');
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create Account</CardTitle>
          <CardDescription className="text-center">
            Join People Matrimony and find your perfect match
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Select value={stateCode} onValueChange={setStateCode} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select your state" />
                </SelectTrigger>
                <SelectContent>
                  {states.map((state) => (
                    <SelectItem key={state.state_code} value={state.state_code}>
                      {state.state_code} - {state.state_name} {state.state_type === 'UT' && '(UT)'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="district">District</Label>
              <Select value={districtCode} onValueChange={setDistrictCode} required disabled={!stateCode}>
                <SelectTrigger>
                  <SelectValue placeholder={stateCode ? "Select your district" : "Select state first"} />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((district) => (
                    <SelectItem key={district.district_short_code} value={district.district_short_code}>
                      {district.district_short_code} - {district.district_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign Up'}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link to="/auth/signin" className="text-primary hover:underline font-medium">
              Sign In
            </Link>
          </div>
          <div className="mt-4 text-center">
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
              ← Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SignUp;