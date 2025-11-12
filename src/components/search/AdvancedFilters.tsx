import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { X, Filter } from 'lucide-react';

interface FilterState {
  gender?: string;
  minAge?: number;
  maxAge?: number;
  minHeight?: number;
  maxHeight?: number;
  maritalStatus?: string[];
  religion?: string;
  caste?: string;
  city?: string;
  state?: string;
  education?: string;
  profession?: string;
  incomeRange?: string;
}

interface AdvancedFiltersProps {
  onApply: (filters: FilterState) => void;
  onClose: () => void;
}

export const AdvancedFilters = ({ onApply, onClose }: AdvancedFiltersProps) => {
  const [filters, setFilters] = useState<FilterState>({});
  const [religions, setReligions] = useState<string[]>([]);
  const [castes, setCastes] = useState<string[]>([]);
  const [states, setStates] = useState<any[]>([]);

  useEffect(() => {
    loadOptions();
  }, []);

  useEffect(() => {
    if (filters.religion) {
      loadCastes(filters.religion);
    }
  }, [filters.religion]);

  const loadOptions = async () => {
    const { data: statesData } = await supabase.from('indian_states').select('*');
    if (statesData) setStates(statesData);
  };

  const loadCastes = async (religion: string) => {
    if (religion === 'Hindu' || religion === 'Jain' || religion === 'Buddhist' || religion === 'Sikh') {
      const { data } = await supabase.from('hindu_castes').select('name');
      if (data) setCastes(data.map(c => c.name));
    } else {
      setCastes([]);
    }
  };

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleReset = () => {
    setFilters({});
    onApply({});
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Advanced Filters
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Filters */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={filters.gender} onValueChange={(v) => setFilters({ ...filters, gender: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Marital Status</Label>
            <Select 
              value={filters.maritalStatus?.[0]} 
              onValueChange={(v) => setFilters({ ...filters, maritalStatus: [v] })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="never_married">Never Married</SelectItem>
                <SelectItem value="divorced">Divorced</SelectItem>
                <SelectItem value="widowed">Widowed</SelectItem>
                <SelectItem value="separated">Separated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Age Range */}
        <div className="space-y-3">
          <Label>Age Range: {filters.minAge || 18} - {filters.maxAge || 60} years</Label>
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              placeholder="Min Age"
              value={filters.minAge || ''}
              onChange={(e) => setFilters({ ...filters, minAge: parseInt(e.target.value) })}
              min={18}
              max={100}
            />
            <Input
              type="number"
              placeholder="Max Age"
              value={filters.maxAge || ''}
              onChange={(e) => setFilters({ ...filters, maxAge: parseInt(e.target.value) })}
              min={18}
              max={100}
            />
          </div>
        </div>

        {/* Height Range */}
        <div className="space-y-3">
          <Label>Height Range (cm): {filters.minHeight || 140} - {filters.maxHeight || 200}</Label>
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              placeholder="Min Height"
              value={filters.minHeight || ''}
              onChange={(e) => setFilters({ ...filters, minHeight: parseInt(e.target.value) })}
              min={140}
              max={220}
            />
            <Input
              type="number"
              placeholder="Max Height"
              value={filters.maxHeight || ''}
              onChange={(e) => setFilters({ ...filters, maxHeight: parseInt(e.target.value) })}
              min={140}
              max={220}
            />
          </div>
        </div>

        <Separator />

        {/* Religious Details */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Religion</Label>
            <Select value={filters.religion} onValueChange={(v) => setFilters({ ...filters, religion: v, caste: undefined })}>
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
                <SelectItem value="Others">Others</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {castes.length > 0 && (
            <div className="space-y-2">
              <Label>Caste</Label>
              <Select value={filters.caste} onValueChange={(v) => setFilters({ ...filters, caste: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select caste" />
                </SelectTrigger>
                <SelectContent>
                  {castes.map((caste) => (
                    <SelectItem key={caste} value={caste}>{caste}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <Separator />

        {/* Location */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>State</Label>
            <Select value={filters.state} onValueChange={(v) => setFilters({ ...filters, state: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                {states.map((state) => (
                  <SelectItem key={state.id} value={state.state_name}>{state.state_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>City</Label>
            <Input
              placeholder="Enter city"
              value={filters.city || ''}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            />
          </div>
        </div>

        <Separator />

        {/* Professional */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Education</Label>
            <Input
              placeholder="e.g., B.Tech, MBA"
              value={filters.education || ''}
              onChange={(e) => setFilters({ ...filters, education: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Profession</Label>
            <Input
              placeholder="e.g., Engineer, Doctor"
              value={filters.profession || ''}
              onChange={(e) => setFilters({ ...filters, profession: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Income Range</Label>
          <Select value={filters.incomeRange} onValueChange={(v) => setFilters({ ...filters, incomeRange: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select income range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Below 2 Lakhs">Below 2 Lakhs</SelectItem>
              <SelectItem value="2-5 Lakhs">2-5 Lakhs</SelectItem>
              <SelectItem value="5-10 Lakhs">5-10 Lakhs</SelectItem>
              <SelectItem value="10-20 Lakhs">10-20 Lakhs</SelectItem>
              <SelectItem value="20+ Lakhs">20+ Lakhs</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={handleReset} className="flex-1">
            Reset All
          </Button>
          <Button onClick={handleApply} className="flex-1 gradient-cta">
            Apply Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};