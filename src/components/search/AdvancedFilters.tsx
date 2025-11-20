import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { X, Filter } from 'lucide-react';
import { AstrologyDropdowns } from '@/components/profile/AstrologyDropdowns';
import { supabase } from '@/integrations/supabase/client';
import { MultiSelectDropdown } from './MultiSelectDropdown';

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
  christian_denomination_id?: string[];
  muslim_subdivision_id?: string[];
  jain_subcaste_id?: string[];
  parsi_jewish_id?: string[];
  country_id?: string[];
  state_id?: string[];
  district_id?: string[];
  local_body_id?: string[];
  native_country_id?: string[];
  native_state_id?: string[];
  native_district_id?: string[];
  native_local_body_id?: string[];
  city?: string;
  native_city?: string;
  mother_tongue_id?: string[];
  rasi_id?: string[];
  nakshatra_id?: string[];
  dosham_id?: string[];
  education_id?: string[];
  occupation_id?: string[];
  annual_income_range?: string;
  food_preference?: string[];
  drinking_habit?: string[];
  smoking_habit?: string[];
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
  const [christianDenominations, setChristianDenominations] = useState<Array<{ id: string; denomination_name: string }>>([]);
  const [muslimSubdivisions, setMuslimSubdivisions] = useState<Array<{ id: string; subdivision_name: string }>>([]);
  const [jainSubcastes, setJainSubcastes] = useState<Array<{ id: string; subcaste_name: string }>>([]);
  const [parsiJewish, setParsiJewish] = useState<Array<{ id: string; community_name: string }>>([]);
  const [rasis, setRasis] = useState<Array<{ id: string; name: string }>>([]);
  const [nakshatras, setNakshatras] = useState<Array<{ id: string; name: string }>>([]);
  const [doshams, setDoshams] = useState<Array<{ id: string; dosham_name: string }>>([]);
  const [countries, setCountries] = useState<Array<{ id: string; name: string }>>([]);
  const [states, setStates] = useState<Array<{ id: string; name: string; country_id: string }>>([]);
  const [districts, setDistricts] = useState<Array<{ id: string; name: string; state_id: string }>>([]);
  const [localBodies, setLocalBodies] = useState<Array<{ id: string; name: string; district_id: string }>>([]);
  const [languages, setLanguages] = useState<Array<{ id: string; name: string }>>([]);
  const [educations, setEducations] = useState<Array<{ id: string; name: string; group_name: string }>>([]);
  const [occupations, setOccupations] = useState<Array<{ id: string; name: string; category: string }>>([]);

  // Load all data on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    const [
      religionsRes, 
      castesRes, 
      subCastesRes, 
      christianDenomsRes, 
      muslimSubsRes, 
      jainSubcastesRes,
      parsiJewishRes,
      rasisRes,
      nakshatrasRes,
      doshamRes,
      countriesRes, 
      statesRes, 
      districtsRes, 
      localBodiesRes, 
      languagesRes, 
      educationsRes, 
      occupationsRes
    ] = await Promise.all([
      supabase.from('religions_new').select('id, name').eq('is_active', true).order('name'),
      supabase.from('castes').select('id, name, religion_id').is('parent_caste_id', null).eq('is_active', true).order('name'),
      supabase.from('castes').select('id, name, parent_caste_id').not('parent_caste_id', 'is', null).eq('is_active', true).order('name'),
      supabase.from('christian_denomination_master').select('id, denomination_name').eq('is_active', true).order('denomination_name'),
      supabase.from('muslim_subdivision_master').select('id, subdivision_name').eq('is_active', true).order('subdivision_name'),
      supabase.from('jain_subcaste_master').select('id, subcaste_name').eq('is_active', true).order('subcaste_name'),
      supabase.from('parsi_jewish_master').select('id, community_name').eq('is_active', true).order('community_name'),
      supabase.from('rasis_new').select('id, name').eq('is_active', true).order('order_index'),
      supabase.from('nakshatras_new').select('id, name').eq('is_active', true).order('order_index'),
      supabase.from('dosham_master').select('id, dosham_name').eq('is_active', true).order('dosham_name'),
      supabase.from('countries_new').select('id, name').eq('is_active', true).order('name'),
      supabase.from('locations_master').select('state_code, state_name, state_type').order('state_name'),
      supabase.from('locations_master').select('state_code, district_short_code, district_name').not('district_short_code', 'is', null).order('district_name'),
      supabase.from('local_bodies').select('id, name, district_id').eq('is_active', true).order('name'),
      supabase.from('languages').select('id, name').order('name'),
      supabase.from('education_levels').select('id, name, group_name').eq('is_active', true).order('sort_order'),
      supabase.from('occupations').select('id, name, category').eq('is_active', true).order('name')
    ]);

    if (religionsRes.data) setReligions(religionsRes.data);
    if (castesRes.data) setCastes(castesRes.data);
    if (subCastesRes.data) setSubCastes(subCastesRes.data);
    if (christianDenomsRes.data) setChristianDenominations(christianDenomsRes.data);
    if (muslimSubsRes.data) setMuslimSubdivisions(muslimSubsRes.data);
    if (jainSubcastesRes.data) setJainSubcastes(jainSubcastesRes.data);
    if (parsiJewishRes.data) setParsiJewish(parsiJewishRes.data);
    if (rasisRes.data) setRasis(rasisRes.data);
    if (nakshatrasRes.data) setNakshatras(nakshatrasRes.data);
    if (doshamRes.data) setDoshams(doshamRes.data);
    if (countriesRes.data) setCountries(countriesRes.data);
    
    // Process unique states from locations_master
    if (statesRes.data) {
      const uniqueStates = statesRes.data.reduce((acc: Array<{ id: string; name: string; country_id: string }>, curr) => {
        if (!acc.find(s => s.id === curr.state_code)) {
          acc.push({
            id: curr.state_code,
            name: `${curr.state_name}${curr.state_type === 'UT' ? ' (UT)' : ''}`,
            country_id: 'india' // Mark all as India for filtering
          });
        }
        return acc;
      }, []);
      setStates(uniqueStates);
    }
    
    // Process districts from locations_master
    if (districtsRes.data) {
      const mappedDistricts = districtsRes.data.map(d => ({
        id: d.district_short_code,
        name: d.district_name,
        state_id: d.state_code
      }));
      setDistricts(mappedDistricts);
    }
    
    if (localBodiesRes.data) setLocalBodies(localBodiesRes.data);
    if (languagesRes.data) setLanguages(languagesRes.data);
    if (educationsRes.data) setEducations(educationsRes.data);
    if (occupationsRes.data) setOccupations(occupationsRes.data);
  };

  const deduplicateById = <T extends { id: string; name: string }>(items: T[]): T[] => {
    const seen = new Map<string, T>();
    items.forEach(item => {
      if (!seen.has(item.id)) {
        seen.set(item.id, item);
      }
    });
    return Array.from(seen.values());
  };

  // Update filter summary
  useEffect(() => {
    const summary: string[] = [];
    if (filters.gender) summary.push(`Gender: ${filters.gender}`);
    if (filters.minAge || filters.maxAge) summary.push(`Age: ${filters.minAge || 18}-${filters.maxAge || 80}`);
    if (filters.religion_id?.length) {
      const names = religions.filter(r => filters.religion_id?.includes(r.id)).map(r => r.name).join(', ');
      summary.push(`Religion: ${names}`);
    }
    setFilterSummary(summary.join('\n') || 'No filters selected');
  }, [filters, religions]);

  const filteredCastes = castes.filter(c => {
    if (!filters.religion_id?.length) return true;
    return filters.religion_id.includes(c.religion_id);
  });
  const filteredSubCastes = subCastes.filter(sc => {
    if (!filters.caste_id?.length) return true;
    return filters.caste_id.includes(sc.parent_caste_id);
  });
  const filteredStates = states; // Show all states regardless of country
  const filteredDistricts = districts.filter(d => {
    // Only show districts if India is selected as country
    const indiaSelected = filters.country_id?.some(id => {
      const country = countries.find(c => c.id === id);
      return country?.name.toLowerCase().includes('india');
    });
    if (!indiaSelected) return false;
    if (!filters.state_id?.length) return true;
    return filters.state_id.includes(d.state_id);
  });
  const filteredLocalBodies = localBodies.filter(lb => {
    if (!filters.district_id?.length) return false;
    return filters.district_id.includes(lb.district_id);
  });
  const nativeFilteredStates = states; // Show all states regardless of country
  const nativeFilteredDistricts = districts.filter(d => {
    // Only show districts if India is selected as native country
    const indiaSelected = filters.native_country_id?.some(id => {
      const country = countries.find(c => c.id === id);
      return country?.name.toLowerCase().includes('india');
    });
    if (!indiaSelected) return false;
    if (!filters.native_state_id?.length) return true;
    return filters.native_state_id.includes(d.state_id);
  });
  const nativeFilteredLocalBodies = localBodies.filter(lb => {
    if (!filters.native_district_id?.length) return false;
    return filters.native_district_id.includes(lb.district_id);
  });

  const hasChristianReligion = filters.religion_id?.some(id => religions.find(r => r.id === id)?.name.toLowerCase().includes('christian'));
  const hasMuslimReligion = filters.religion_id?.some(id => religions.find(r => r.id === id)?.name.toLowerCase().includes('muslim'));
  const hasJainReligion = filters.religion_id?.some(id => religions.find(r => r.id === id)?.name.toLowerCase().includes('jain'));
  const hasParsiOrJewishReligion = filters.religion_id?.some(id => {
    const religion = religions.find(r => r.id === id);
    return ['parsi', 'jewish'].some(name => religion?.name.toLowerCase().includes(name));
  });
  const hasHinduReligion = filters.religion_id?.some(id => {
    const religion = religions.find(r => r.id === id);
    return ['hindu', 'sikh', 'buddhist'].some(name => religion?.name.toLowerCase().includes(name));
  });

  // Debug logging
  useEffect(() => {
    console.log('Selected religion IDs:', filters.religion_id);
    console.log('Available religions:', religions);
    console.log('Has Christian:', hasChristianReligion);
    console.log('Has Muslim:', hasMuslimReligion);
    console.log('Has Hindu:', hasHinduReligion);
    console.log('Christian denominations:', christianDenominations);
    console.log('Muslim subdivisions:', muslimSubdivisions);
  }, [filters.religion_id, hasChristianReligion, hasMuslimReligion, hasHinduReligion]);

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2"><Filter className="h-5 w-5" />Advanced Filters</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="h-4 w-4" /></Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Basic Details</Label>
          <div className="space-y-3">
            <Label>Gender</Label>
            <Select value={filters.gender} onValueChange={(v) => setFilters({ ...filters, gender: v })}>
              <SelectTrigger className="bg-background"><SelectValue placeholder="Select gender" /></SelectTrigger>
              <SelectContent className="z-50 bg-background">
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <MultiSelectDropdown label="Marital Status" options={[{id:'never_married',name:'Never Married'},{id:'divorced',name:'Divorced'},{id:'widowed',name:'Widowed'},{id:'separated',name:'Separated'}]} selectedIds={filters.maritalStatus||[]} onChange={(ids)=>setFilters({...filters,maritalStatus:ids})} placeholder="Select marital status"/>
          {filters.maritalStatus?.length > 0 && !filters.maritalStatus.includes('never_married') && (
            <MultiSelectDropdown label="Children Status" options={[{id:'none',name:'No Children'},{id:'have_children',name:'Have Children'}]} selectedIds={filters.children_status||[]} onChange={(ids)=>setFilters({...filters,children_status:ids})} placeholder="Select children status"/>
          )}
        </div>
        <Separator/>
        <div className="space-y-4">
          <Label>Age Range (years)</Label>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Min Age: {filters.minAge||18}</Label>
              <Slider value={[filters.minAge||18]} onValueChange={([v])=>setFilters({...filters,minAge:v})} min={18} max={80} step={1}/>
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Max Age: {filters.maxAge||80}</Label>
              <Slider value={[filters.maxAge||80]} onValueChange={([v])=>setFilters({...filters,maxAge:v})} min={18} max={80} step={1}/>
            </div>
          </div>
        </div>
        <Separator/>
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Religious Details</Label>
          <MultiSelectDropdown 
            label="Religion" 
            options={religions} 
            selectedIds={filters.religion_id||[]} 
            onChange={(ids)=>setFilters({...filters,religion_id:ids, caste_id: [], sub_caste_id: [], christian_denomination_id: [], muslim_subdivision_id: [], jain_subcaste_id: [], parsi_jewish_id: []})} 
            placeholder="Select religion(s)"
          />
          {hasChristianReligion && (
            <MultiSelectDropdown 
              label="Christian Denomination" 
              options={christianDenominations.map(d => ({ id: d.id, name: d.denomination_name }))} 
              selectedIds={filters.christian_denomination_id||[]} 
              onChange={(ids)=>setFilters({...filters,christian_denomination_id:ids})} 
              placeholder="Select Christian denomination(s)"
            />
          )}
          {hasMuslimReligion && (
            <MultiSelectDropdown 
              label="Muslim Subdivision" 
              options={muslimSubdivisions.map(m => ({ id: m.id, name: m.subdivision_name }))} 
              selectedIds={filters.muslim_subdivision_id||[]} 
              onChange={(ids)=>setFilters({...filters,muslim_subdivision_id:ids})} 
              placeholder="Select Muslim subdivision(s)"
            />
          )}
          {hasJainReligion && (
            <MultiSelectDropdown 
              label="Jain Subcaste" 
              options={jainSubcastes.map(j => ({ id: j.id, name: j.subcaste_name }))} 
              selectedIds={filters.jain_subcaste_id||[]} 
              onChange={(ids)=>setFilters({...filters,jain_subcaste_id:ids})} 
              placeholder="Select Jain subcaste(s)"
            />
          )}
          {hasParsiOrJewishReligion && (
            <MultiSelectDropdown 
              label="Parsi/Jewish Community" 
              options={parsiJewish.map(p => ({ id: p.id, name: p.community_name }))} 
              selectedIds={filters.parsi_jewish_id||[]} 
              onChange={(ids)=>setFilters({...filters,parsi_jewish_id:ids})} 
              placeholder="Select community"
            />
          )}
          {hasHinduReligion && (
            <MultiSelectDropdown 
              label="Caste" 
              options={filteredCastes} 
              selectedIds={filters.caste_id||[]} 
              onChange={(ids)=>setFilters({...filters,caste_id:ids, sub_caste_id: []})} 
              placeholder="Select caste(s)"
            />
          )}
          {hasHinduReligion && (
            <MultiSelectDropdown 
              label="Sub-Caste" 
              options={filteredSubCastes} 
              selectedIds={filters.sub_caste_id||[]} 
              onChange={(ids)=>setFilters({...filters,sub_caste_id:ids})} 
              placeholder={filters.caste_id?.length ? "Select sub-caste(s)" : "Select caste first"}
            />
          )}
          {hasHinduReligion && (
            <>
              <MultiSelectDropdown 
                label="Rasi / Moon Sign" 
                options={rasis} 
                selectedIds={filters.rasi_id||[]} 
                onChange={(ids)=>setFilters({...filters,rasi_id:ids})} 
                placeholder="Select rasi(s)"
              />
              <MultiSelectDropdown 
                label="Nakshatra / Star" 
                options={nakshatras} 
                selectedIds={filters.nakshatra_id||[]} 
                onChange={(ids)=>setFilters({...filters,nakshatra_id:ids})} 
                placeholder="Select nakshatra(s)"
              />
              <MultiSelectDropdown 
                label="Dosham" 
                options={doshams.map(d => ({ id: d.id, name: d.dosham_name }))} 
                selectedIds={filters.dosham_id||[]} 
                onChange={(ids)=>setFilters({...filters,dosham_id:ids})} 
                placeholder="Select dosham(s)"
              />
            </>
          )}
        </div>
        <Separator/>
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Current Location</Label>
          <MultiSelectDropdown 
            label="Country" 
            options={countries} 
            selectedIds={filters.country_id||[]} 
            onChange={(ids)=>setFilters({...filters,country_id:ids, state_id: [], district_id: [], local_body_id: []})} 
            placeholder="Select country(ies)"
          />
          <MultiSelectDropdown 
            label="State" 
            options={filteredStates} 
            selectedIds={filters.state_id||[]} 
            onChange={(ids)=>setFilters({...filters,state_id:ids, district_id: [], local_body_id: []})} 
            placeholder="Select state(s)"
          />
          <MultiSelectDropdown 
            label="District" 
            options={filteredDistricts} 
            selectedIds={filters.district_id||[]} 
            onChange={(ids)=>setFilters({...filters,district_id:ids, local_body_id: []})} 
            placeholder={filters.country_id?.some(id => countries.find(c => c.id === id)?.name.toLowerCase().includes('india')) ? "Select district(s)" : "Select India as country first"}
          />
          <MultiSelectDropdown 
            label="Local Body" 
            options={filteredLocalBodies} 
            selectedIds={filters.local_body_id||[]} 
            onChange={(ids)=>setFilters({...filters,local_body_id:ids})} 
            placeholder={filters.district_id?.length ? (filteredLocalBodies.length === 0 ? "No local bodies available" : "Select local body(ies)") : "Select district first"}
          />
          <div className="space-y-2">
            <Label>City / Town</Label>
            <Textarea
              value={filters.city || ''}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              placeholder="Enter city or town name"
              className="bg-background"
              rows={2}
            />
          </div>
        </div>
        <Separator/>
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Native Location</Label>
          <MultiSelectDropdown 
            label="Native Country" 
            options={countries} 
            selectedIds={filters.native_country_id||[]} 
            onChange={(ids)=>setFilters({...filters,native_country_id:ids, native_state_id: []})} 
            placeholder="Select native country(ies)"
          />
          <MultiSelectDropdown 
            label="Native State" 
            options={nativeFilteredStates} 
            selectedIds={filters.native_state_id||[]} 
            onChange={(ids)=>setFilters({...filters,native_state_id:ids, native_district_id: [], native_local_body_id: []})} 
            placeholder="Select native state(s)"
          />
          <MultiSelectDropdown 
            label="Native District" 
            options={nativeFilteredDistricts} 
            selectedIds={filters.native_district_id||[]} 
            onChange={(ids)=>setFilters({...filters,native_district_id:ids, native_local_body_id: []})} 
            placeholder={filters.native_country_id?.some(id => countries.find(c => c.id === id)?.name.toLowerCase().includes('india')) ? "Select native district(s)" : "Select India as native country first"}
          />
          <MultiSelectDropdown 
            label="Native Local Body" 
            options={nativeFilteredLocalBodies} 
            selectedIds={filters.native_local_body_id||[]} 
            onChange={(ids)=>setFilters({...filters,native_local_body_id:ids})} 
            placeholder={filters.native_district_id?.length ? (nativeFilteredLocalBodies.length === 0 ? "No local bodies available" : "Select native local body(ies)") : "Select native district first"}
          />
          <div className="space-y-2">
            <Label>Native City</Label>
            <Textarea
              value={filters.native_city || ''}
              onChange={(e) => setFilters({ ...filters, native_city: e.target.value })}
              placeholder="Enter native city name"
              className="bg-background"
              rows={2}
            />
          </div>
        </div>
        <Separator/>
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Language & Professional Details</Label>
          <MultiSelectDropdown label="Mother Tongue" options={languages} selectedIds={filters.mother_tongue_id||[]} onChange={(ids)=>setFilters({...filters,mother_tongue_id:ids})} placeholder="Select mother tongue(s)"/>
          <MultiSelectDropdown label="Education" options={educations} selectedIds={filters.education_id||[]} onChange={(ids)=>setFilters({...filters,education_id:ids})} placeholder="Select education level(s)"/>
          <MultiSelectDropdown label="Occupation" options={occupations} selectedIds={filters.occupation_id||[]} onChange={(ids)=>setFilters({...filters,occupation_id:ids})} placeholder="Select occupation(s)"/>
        </div>
        <Separator/>
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Lifestyle Preferences</Label>
          <MultiSelectDropdown 
            label="Food Preference" 
            options={[
              {id:'vegetarian',name:'Vegetarian'},
              {id:'non_vegetarian',name:'Non-Vegetarian'},
              {id:'eggetarian',name:'Eggetarian'}
            ]} 
            selectedIds={filters.food_preference||[]} 
            onChange={(ids)=>setFilters({...filters,food_preference:ids})} 
            placeholder="Select food preference(s)"
          />
          <MultiSelectDropdown 
            label="Drinking Habit" 
            options={[
              {id:'none',name:'No'},
              {id:'social',name:'Social Drinker'},
              {id:'regular',name:'Regular'}
            ]} 
            selectedIds={filters.drinking_habit||[]} 
            onChange={(ids)=>setFilters({...filters,drinking_habit:ids})} 
            placeholder="Select drinking habit(s)"
          />
          <MultiSelectDropdown 
            label="Smoking Habit" 
            options={[
              {id:'none',name:'No'},
              {id:'social',name:'Social Smoker'},
              {id:'regular',name:'Regular'}
            ]} 
            selectedIds={filters.smoking_habit||[]} 
            onChange={(ids)=>setFilters({...filters,smoking_habit:ids})} 
            placeholder="Select smoking habit(s)"
          />
        </div>
        <Separator/>
        <div className="space-y-3">
          <Label className="text-lg font-semibold">Selected Filters Summary</Label>
          <Textarea value={filterSummary} readOnly className="min-h-[150px] bg-muted/50 resize-none" placeholder="Your selected filters will appear here..."/>
        </div>
        <div className="flex gap-3 pt-4">
          <Button onClick={()=>setFilters({})} variant="outline" className="flex-1">Reset Filters</Button>
          <Button onClick={()=>onApply(filters)} className="flex-1">Apply Filters</Button>
        </div>
      </CardContent>
    </Card>
  );
};
