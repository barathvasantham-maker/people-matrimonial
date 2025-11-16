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
import { LocationDropdowns } from '@/components/profile/LocationDropdowns';
import { ReligionCasteDropdowns } from '@/components/profile/ReligionCasteDropdowns';
import { AstrologyDropdowns } from '@/components/profile/AstrologyDropdowns';
import { EducationDropdown } from '@/components/profile/EducationDropdown';
import { OccupationDropdown } from '@/components/profile/OccupationDropdown';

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
    if (filters.religion_id?.length) summary.push(`Religion Selected`);
    if (filters.caste_id?.length) summary.push(`Caste Selected`);
    if (filters.sub_caste_id?.length) summary.push(`Sub-Caste Selected`);
    if (filters.country_id?.length) summary.push(`Country Selected`);
    if (filters.state_id?.length) summary.push(`State Selected`);
    if (filters.district_id?.length) summary.push(`District Selected`);
    if (filters.local_body_id?.length) summary.push(`Local Body Selected`);
    if (filters.rasi_id?.length) summary.push(`Rasi Selected`);
    if (filters.nakshatra_id?.length) summary.push(`Nakshatra Selected`);
    if (filters.education_id?.length) summary.push(`Education Selected`);
    if (filters.occupation_id?.length) summary.push(`Occupation Selected`);
    if (filters.annual_income_range) summary.push(`Income: ${filters.annual_income_range}`);

    setFilterSummary(summary.length > 0 ? summary.join('\n') : 'No filters selected');
  }, [filters]);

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
          <Label className="text-lg font-semibold">Religious Details</Label>
          <p className="text-sm text-muted-foreground">Select one option from each dropdown to filter. Filters work independently.</p>
          <ReligionCasteDropdowns
            religionId={filters.religion_id?.[0] || ''}
            casteId={filters.caste_id?.[0] || ''}
            subCasteId={filters.sub_caste_id?.[0] || ''}
            onReligionChange={(v) => setFilters({ ...filters, religion_id: v ? [v] : [], caste_id: [], sub_caste_id: [] })}
            onCasteChange={(v) => setFilters({ ...filters, caste_id: v ? [v] : [], sub_caste_id: [] })}
            onSubCasteChange={(v) => setFilters({ ...filters, sub_caste_id: v ? [v] : [] })}
          />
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
          <Label className="text-lg font-semibold">Location</Label>
          <LocationDropdowns
            countryId={filters.country_id?.[0] || ''}
            stateId={filters.state_id?.[0] || ''}
            districtId={filters.district_id?.[0] || ''}
            localBodyId={filters.local_body_id?.[0] || ''}
            onCountryChange={(v) => setFilters({ ...filters, country_id: v ? [v] : [], state_id: [], district_id: [], local_body_id: [] })}
            onStateChange={(v) => setFilters({ ...filters, state_id: v ? [v] : [], district_id: [], local_body_id: [] })}
            onDistrictChange={(v) => setFilters({ ...filters, district_id: v ? [v] : [], local_body_id: [] })}
            onLocalBodyChange={(v) => setFilters({ ...filters, local_body_id: v ? [v] : [] })}
            onNRIChange={() => {}}
          />
        </div>

        <Separator />

        {/* Professional Details */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Professional Details</Label>
          
          <EducationDropdown
            educationId={filters.education_id?.[0] || ''}
            additionalDetails=""
            onEducationChange={(v) => setFilters({ ...filters, education_id: v ? [v] : [] })}
            onAdditionalDetailsChange={() => {}}
          />

          <OccupationDropdown
            occupationId={filters.occupation_id?.[0] || ''}
            occupationDetails=""
            annualIncomeRange={filters.annual_income_range || ''}
            onOccupationChange={(v) => setFilters({ ...filters, occupation_id: v ? [v] : [] })}
            onOccupationDetailsChange={() => {}}
            onAnnualIncomeRangeChange={(v) => setFilters({ ...filters, annual_income_range: v })}
          />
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
