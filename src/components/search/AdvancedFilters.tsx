import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { X, Filter } from 'lucide-react';
import { AstrologyDropdowns } from '@/components/profile/AstrologyDropdowns';
import { supabase } from '@/integrations/supabase/client';
import { ScrollArea } from '@/components/ui/scroll-area';

interface FilterState {
  gender?: string;
  minAge?: number;
  maxAge?: number;
  minHeight?: number;
  maxHeight?: number;
  maritalStatus?: string[];
  children_status?: string[];
  religion_id?: string[];
  caste_id?: string[];
  sub_caste_id?: string[];
  christian_subdivision_id?: string[];
  muslim_subdivision_id?: string[];
  country_id?: string[];
  state_id?: string[];
  district_id?: string[];
  local_body_id?: string[];
  rasi_id?: string[];
  nakshatra_id?: string[];
  education_id?: string[];
  occupation_id?: string[];
  annual_income_range?: string;
}

interface AdvancedFiltersProps {
  onApply: (filters: FilterState) => void;
  onClose: () => void;
}

export const AdvancedFilters = ({ onApply, onClose }: AdvancedFiltersProps) => {
  const [filters, setFilters] = useState<FilterState>({});
  const [filterSummary, setFilterSummary] = useState('');

  // Data states
  const [religions, setReligions] = useState<Array<{ id: string; name: string }>>([]);
  const [castes, setCastes] = useState<Array<{ id: string; name: string; religion_id: string }>>([]);
  const [subCastes, setSubCastes] = useState<Array<{ id: string; name: string; parent_caste_id: string }>>([]);
  const [christianSubdivisions, setChristianSubdivisions] = useState<Array<{ id: string; name: string }>>([]);
  const [muslimSubdivisions, setMuslimSubdivisions] = useState<Array<{ id: string; name: string }>>([]);
  const [countries, setCountries] = useState<Array<{ id: string; name: string }>>([]);
  const [states, setStates] = useState<Array<{ id: string; name: string; country_id: string }>>([]);
  const [districts, setDistricts] = useState<Array<{ id: string; name: string; state_id: string }>>([]);
  const [localBodies, setLocalBodies] = useState<Array<{ id: string; name: string; district_id: string }>>([]);
  const [educations, setEducations] = useState<Array<{ id: string; name: string; group_name: string }>>([]);
  const [occupations, setOccupations] = useState<Array<{ id: string; name: string; category: string }>>([]);

  // Load all data on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    const [religionsRes, castesRes, subCastesRes, christianSubsRes, muslimSubsRes, countriesRes, statesRes, districtsRes, localBodiesRes, educationsRes, occupationsRes] = await Promise.all([
      supabase.from('religions_new').select('id, name').eq('is_active', true).order('name'),
      supabase.from('castes').select('id, name, religion_id').is('parent_caste_id', null).eq('is_active', true).order('name'),
      supabase.from('castes').select('id, name, parent_caste_id').not('parent_caste_id', 'is', null).eq('is_active', true).order('name'),
      supabase.from('christian_subdivisions').select('id, name').order('name'),
      supabase.from('muslim_subdivisions').select('id, name').order('name'),
      supabase.from('countries_new').select('id, name').eq('is_active', true).order('name'),
      supabase.from('states').select('id, name, country_id').eq('is_active', true).order('name'),
      supabase.from('districts').select('id, name, state_id').eq('is_active', true).order('name'),
      supabase.from('local_bodies').select('id, name, district_id').eq('is_active', true).order('name'),
      supabase.from('education_levels').select('id, name, group_name').eq('is_active', true).order('sort_order'),
      supabase.from('occupations').select('id, name, category').eq('is_active', true).order('category, name'),
    ]);

    if (religionsRes.data) setReligions(religionsRes.data);
    if (castesRes.data) setCastes(castesRes.data);
    if (subCastesRes.data) setSubCastes(subCastesRes.data);
    if (christianSubsRes.data) setChristianSubdivisions(christianSubsRes.data);
    if (muslimSubsRes.data) setMuslimSubdivisions(muslimSubsRes.data);
    if (countriesRes.data) setCountries(countriesRes.data);
    if (statesRes.data) setStates(statesRes.data);
    if (districtsRes.data) setDistricts(districtsRes.data);
    if (localBodiesRes.data) setLocalBodies(localBodiesRes.data);
    if (educationsRes.data) setEducations(educationsRes.data);
    if (occupationsRes.data) setOccupations(occupationsRes.data);
  };

  useEffect(() => {
    // Generate filter summary whenever filters change
    const summary: string[] = [];
    
    if (filters.gender) summary.push(`Gender: ${filters.gender}`);
    if (filters.minAge || filters.maxAge) {
      summary.push(`Age: ${filters.minAge || 'any'} - ${filters.maxAge || 'any'}`);
    }
    if (filters.minHeight || filters.maxHeight) {
      summary.push(`Height: ${filters.minHeight || 'any'}cm - ${filters.maxHeight || 'any'}cm`);
    }
    if (filters.maritalStatus?.length) {
      summary.push(`Marital Status: ${filters.maritalStatus.join(', ')}`);
    }
    if (filters.children_status?.length) {
      summary.push(`Children Status: ${filters.children_status.join(', ')}`);
    }
    if (filters.religion_id?.length) {
      const names = religions.filter(r => filters.religion_id?.includes(r.id)).map(r => r.name);
      summary.push(`Religion: ${names.join(', ')}`);
    }
    if (filters.christian_subdivision_id?.length) {
      const names = christianSubdivisions.filter(cs => filters.christian_subdivision_id?.includes(cs.id)).map(cs => cs.name);
      summary.push(`Christian Subdivision: ${names.join(', ')}`);
    }
    if (filters.muslim_subdivision_id?.length) {
      const names = muslimSubdivisions.filter(ms => filters.muslim_subdivision_id?.includes(ms.id)).map(ms => ms.name);
      summary.push(`Muslim Subdivision: ${names.join(', ')}`);
    }
    if (filters.caste_id?.length) {
      const names = castes.filter(c => filters.caste_id?.includes(c.id)).map(c => c.name);
      summary.push(`Caste: ${names.join(', ')}`);
    }
    if (filters.sub_caste_id?.length) {
      const names = subCastes.filter(sc => filters.sub_caste_id?.includes(sc.id)).map(sc => sc.name);
      summary.push(`Sub-Caste: ${names.join(', ')}`);
    }
    if (filters.country_id?.length) {
      const names = countries.filter(c => filters.country_id?.includes(c.id)).map(c => c.name);
      summary.push(`Country: ${names.join(', ')}`);
    }
    if (filters.state_id?.length) {
      const names = states.filter(s => filters.state_id?.includes(s.id)).map(s => s.name);
      summary.push(`State: ${names.join(', ')}`);
    }
    if (filters.district_id?.length) {
      const names = districts.filter(d => filters.district_id?.includes(d.id)).map(d => d.name);
      summary.push(`District: ${names.join(', ')}`);
    }
    if (filters.local_body_id?.length) {
      const names = localBodies.filter(lb => filters.local_body_id?.includes(lb.id)).map(lb => lb.name);
      summary.push(`Local Body: ${names.join(', ')}`);
    }
    if (filters.rasi_id?.length) summary.push(`Rasi Selected`);
    if (filters.nakshatra_id?.length) summary.push(`Nakshatra Selected`);
    if (filters.education_id?.length) {
      const names = educations.filter(e => filters.education_id?.includes(e.id)).map(e => e.name);
      summary.push(`Education: ${names.join(', ')}`);
    }
    if (filters.occupation_id?.length) {
      const names = occupations.filter(o => filters.occupation_id?.includes(o.id)).map(o => o.name);
      summary.push(`Occupation: ${names.join(', ')}`);
    }
    if (filters.annual_income_range) summary.push(`Income: ${filters.annual_income_range}`);

    setFilterSummary(summary.length > 0 ? summary.join('\n') : 'No filters selected');
  }, [filters, religions, castes, subCastes, countries, states, districts, localBodies, educations, occupations]);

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
        {/* Filter Summary Box */}
        <div className="space-y-2">
          <Label htmlFor="filterSummary" className="text-base font-semibold">Selected Filters Summary</Label>
          <Textarea 
            id="filterSummary"
            value={filterSummary}
            readOnly
            placeholder="Select filters to see summary here..."
            className="min-h-[120px] font-mono text-sm resize-none"
          />
        </div>

        <Separator />

        {/* Basic Filters */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={filters.gender} onValueChange={(v) => setFilters({ ...filters, gender: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent className="z-50">
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">Marital Status (Multiple)</Label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'never_married', label: 'Never Married' },
                { value: 'divorced', label: 'Divorced' },
                { value: 'widowed', label: 'Widowed' },
                { value: 'separated', label: 'Separated' },
              ].map((status) => (
                <div key={status.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`marital-${status.value}`}
                    checked={filters.maritalStatus?.includes(status.value)}
                    onCheckedChange={(checked) => {
                      const current = filters.maritalStatus || [];
                      setFilters({
                        ...filters,
                        maritalStatus: checked
                          ? [...current, status.value]
                          : current.filter((v) => v !== status.value),
                      });
                    }}
                  />
                  <label
                    htmlFor={`marital-${status.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {status.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">Children Status (Multiple)</Label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'none', label: 'No Children' },
                { value: 'have_children', label: 'Have Children' },
              ].map((status) => (
                <div key={status.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`children-${status.value}`}
                    checked={filters.children_status?.includes(status.value)}
                    onCheckedChange={(checked) => {
                      const current = filters.children_status || [];
                      setFilters({
                        ...filters,
                        children_status: checked
                          ? [...current, status.value]
                          : current.filter((v) => v !== status.value),
                      });
                    }}
                  />
                  <label
                    htmlFor={`children-${status.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {status.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Separator />

        {/* Age Range */}
        <div className="space-y-4">
          <Label>Age Range (years)</Label>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Min Age: {filters.minAge || 18}</Label>
              <Slider
                value={[filters.minAge || 18]}
                onValueChange={([v]) => setFilters({ ...filters, minAge: v })}
                min={18}
                max={80}
                step={1}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Max Age: {filters.maxAge || 80}</Label>
              <Slider
                value={[filters.maxAge || 80]}
                onValueChange={([v]) => setFilters({ ...filters, maxAge: v })}
                min={18}
                max={80}
                step={1}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Height Range */}
        <div className="space-y-4">
          <Label>Height Range (cm)</Label>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Min Height: {filters.minHeight || 140} cm</Label>
              <Slider
                value={[filters.minHeight || 140]}
                onValueChange={([v]) => setFilters({ ...filters, minHeight: v })}
                min={140}
                max={220}
                step={1}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Max Height: {filters.maxHeight || 220} cm</Label>
              <Slider
                value={[filters.maxHeight || 220]}
                onValueChange={([v]) => setFilters({ ...filters, maxHeight: v })}
                min={140}
                max={220}
                step={1}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Religious Details */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Religious Details (Multiple)</Label>
          
          <div className="space-y-3">
            <Label className="text-base font-semibold">Religion</Label>
            <ScrollArea className="h-[200px] border rounded-md p-3">
              <div className="space-y-2">
                {religions.map((religion) => (
                  <div key={religion.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`religion-${religion.id}`}
                      checked={filters.religion_id?.includes(religion.id)}
                      onCheckedChange={(checked) => {
                        const current = filters.religion_id || [];
                        setFilters({
                          ...filters,
                          religion_id: checked
                            ? [...current, religion.id]
                            : current.filter((v) => v !== religion.id),
                        });
                      }}
                    />
                    <label
                      htmlFor={`religion-${religion.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {religion.name}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Christian Subdivision - shown if any Christian religion is selected */}
          {filters.religion_id?.some(id => {
            const religion = religions.find(r => r.id === id);
            return religion?.name.toLowerCase().includes('christian');
          }) && (
            <div className="space-y-3">
              <Label className="text-base font-semibold">Christian Subdivision</Label>
              <ScrollArea className="h-[200px] border rounded-md p-3">
                <div className="space-y-2">
                  {christianSubdivisions.map((subdivision) => (
                    <div key={subdivision.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`christian-sub-${subdivision.id}`}
                        checked={filters.christian_subdivision_id?.includes(subdivision.id)}
                        onCheckedChange={(checked) => {
                          const current = filters.christian_subdivision_id || [];
                          setFilters({
                            ...filters,
                            christian_subdivision_id: checked
                              ? [...current, subdivision.id]
                              : current.filter((v) => v !== subdivision.id),
                          });
                        }}
                      />
                      <label
                        htmlFor={`christian-sub-${subdivision.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {subdivision.name}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Muslim Subdivision - shown if any Muslim religion is selected */}
          {filters.religion_id?.some(id => {
            const religion = religions.find(r => r.id === id);
            return religion?.name.toLowerCase().includes('muslim');
          }) && (
            <div className="space-y-3">
              <Label className="text-base font-semibold">Muslim Subdivision</Label>
              <ScrollArea className="h-[200px] border rounded-md p-3">
                <div className="space-y-2">
                  {muslimSubdivisions.map((subdivision) => (
                    <div key={subdivision.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`muslim-sub-${subdivision.id}`}
                        checked={filters.muslim_subdivision_id?.includes(subdivision.id)}
                        onCheckedChange={(checked) => {
                          const current = filters.muslim_subdivision_id || [];
                          setFilters({
                            ...filters,
                            muslim_subdivision_id: checked
                              ? [...current, subdivision.id]
                              : current.filter((v) => v !== subdivision.id),
                          });
                        }}
                      />
                      <label
                        htmlFor={`muslim-sub-${subdivision.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {subdivision.name}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Caste - shown if any Hindu religion is selected */}
          {filters.religion_id?.some(id => {
            const religion = religions.find(r => r.id === id);
            return religion?.name.toLowerCase().includes('hindu');
          }) && (
            <div className="space-y-3">
              <Label className="text-base font-semibold">Caste</Label>
              <ScrollArea className="h-[200px] border rounded-md p-3">
                <div className="space-y-2">
                  {castes.map((caste) => (
                    <div key={caste.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`caste-${caste.id}`}
                        checked={filters.caste_id?.includes(caste.id)}
                        onCheckedChange={(checked) => {
                          const current = filters.caste_id || [];
                          setFilters({
                            ...filters,
                            caste_id: checked
                              ? [...current, caste.id]
                              : current.filter((v) => v !== caste.id),
                          });
                        }}
                      />
                      <label
                        htmlFor={`caste-${caste.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {caste.name}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Sub-Caste - shown if any caste is selected */}
          {filters.caste_id?.length > 0 && (
            <div className="space-y-3">
              <Label className="text-base font-semibold">Sub-Caste</Label>
              <ScrollArea className="h-[200px] border rounded-md p-3">
                <div className="space-y-2">
                  {subCastes.map((subCaste) => (
                    <div key={subCaste.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`subcaste-${subCaste.id}`}
                        checked={filters.sub_caste_id?.includes(subCaste.id)}
                        onCheckedChange={(checked) => {
                          const current = filters.sub_caste_id || [];
                          setFilters({
                            ...filters,
                            sub_caste_id: checked
                              ? [...current, subCaste.id]
                              : current.filter((v) => v !== subCaste.id),
                          });
                        }}
                      />
                      <label
                        htmlFor={`subcaste-${subCaste.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {subCaste.name}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>

        <Separator />

        {/* Astrology */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Astrology</Label>
          <AstrologyDropdowns
            rasiId={filters.rasi_id?.[0] || ''}
            nakshatraId={filters.nakshatra_id?.[0] || ''}
            onRasiChange={(v) => setFilters({ ...filters, rasi_id: v ? [v] : [] })}
            onNakshatraChange={(v) => setFilters({ ...filters, nakshatra_id: v ? [v] : [] })}
            showNote={false}
          />
        </div>

        <Separator />

        {/* Location */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Location (Multiple)</Label>
          
          <div className="space-y-3">
            <Label className="text-base font-semibold">Country</Label>
            <ScrollArea className="h-[200px] border rounded-md p-3">
              <div className="space-y-2">
                {countries.map((country) => (
                  <div key={country.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`country-${country.id}`}
                      checked={filters.country_id?.includes(country.id)}
                      onCheckedChange={(checked) => {
                        const current = filters.country_id || [];
                        setFilters({
                          ...filters,
                          country_id: checked
                            ? [...current, country.id]
                            : current.filter((v) => v !== country.id),
                        });
                      }}
                    />
                    <label
                      htmlFor={`country-${country.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {country.name}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">State</Label>
            <ScrollArea className="h-[200px] border rounded-md p-3">
              <div className="space-y-2">
                {states.map((state) => (
                  <div key={state.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`state-${state.id}`}
                      checked={filters.state_id?.includes(state.id)}
                      onCheckedChange={(checked) => {
                        const current = filters.state_id || [];
                        setFilters({
                          ...filters,
                          state_id: checked
                            ? [...current, state.id]
                            : current.filter((v) => v !== state.id),
                        });
                      }}
                    />
                    <label
                      htmlFor={`state-${state.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {state.name}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">District</Label>
            <ScrollArea className="h-[200px] border rounded-md p-3">
              <div className="space-y-2">
                {districts.map((district) => (
                  <div key={district.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`district-${district.id}`}
                      checked={filters.district_id?.includes(district.id)}
                      onCheckedChange={(checked) => {
                        const current = filters.district_id || [];
                        setFilters({
                          ...filters,
                          district_id: checked
                            ? [...current, district.id]
                            : current.filter((v) => v !== district.id),
                        });
                      }}
                    />
                    <label
                      htmlFor={`district-${district.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {district.name}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">Local Body</Label>
            <ScrollArea className="h-[200px] border rounded-md p-3">
              <div className="space-y-2">
                {localBodies.map((localBody) => (
                  <div key={localBody.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`localbody-${localBody.id}`}
                      checked={filters.local_body_id?.includes(localBody.id)}
                      onCheckedChange={(checked) => {
                        const current = filters.local_body_id || [];
                        setFilters({
                          ...filters,
                          local_body_id: checked
                            ? [...current, localBody.id]
                            : current.filter((v) => v !== localBody.id),
                        });
                      }}
                    />
                    <label
                      htmlFor={`localbody-${localBody.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {localBody.name}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>

        <Separator />

        {/* Professional Details */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Professional Details (Multiple)</Label>
          
          <div className="space-y-3">
            <Label className="text-base font-semibold">Education</Label>
            <ScrollArea className="h-[200px] border rounded-md p-3">
              <div className="space-y-2">
                {educations.map((education) => (
                  <div key={education.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`education-${education.id}`}
                      checked={filters.education_id?.includes(education.id)}
                      onCheckedChange={(checked) => {
                        const current = filters.education_id || [];
                        setFilters({
                          ...filters,
                          education_id: checked
                            ? [...current, education.id]
                            : current.filter((v) => v !== education.id),
                        });
                      }}
                    />
                    <label
                      htmlFor={`education-${education.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {education.name}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">Occupation</Label>
            <ScrollArea className="h-[200px] border rounded-md p-3">
              <div className="space-y-2">
                {occupations.map((occupation) => (
                  <div key={occupation.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`occupation-${occupation.id}`}
                      checked={filters.occupation_id?.includes(occupation.id)}
                      onCheckedChange={(checked) => {
                        const current = filters.occupation_id || [];
                        setFilters({
                          ...filters,
                          occupation_id: checked
                            ? [...current, occupation.id]
                            : current.filter((v) => v !== occupation.id),
                        });
                      }}
                    />
                    <label
                      htmlFor={`occupation-${occupation.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {occupation.name}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="space-y-2">
            <Label>Annual Income Range</Label>
            <Select value={filters.annual_income_range || ''} onValueChange={(v) => setFilters({ ...filters, annual_income_range: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Select income range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="< 3 Lakh">{'< 3 Lakh'}</SelectItem>
                <SelectItem value="3 - 5 Lakh">3 - 5 Lakh</SelectItem>
                <SelectItem value="5 - 10 Lakh">5 - 10 Lakh</SelectItem>
                <SelectItem value="10 - 15 Lakh">10 - 15 Lakh</SelectItem>
                <SelectItem value="15 - 20 Lakh">15 - 20 Lakh</SelectItem>
                <SelectItem value="20 - 30 Lakh">20 - 30 Lakh</SelectItem>
                <SelectItem value="30 - 50 Lakh">30 - 50 Lakh</SelectItem>
                <SelectItem value="> 50 Lakh">{'> 50 Lakh'}</SelectItem>
                <SelectItem value="Confidential">Confidential</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button onClick={handleReset} variant="outline" className="flex-1">
            Reset All
          </Button>
          <Button onClick={handleApply} className="flex-1">
            Apply Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
