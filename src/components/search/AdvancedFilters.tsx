import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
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
  religion_id?: string;
  caste_id?: string;
  sub_caste_id?: string;
  country_id?: string;
  state_id?: string;
  district_id?: string;
  local_body_id?: string;
  rasi_id?: string;
  nakshatra_id?: string;
  education_id?: string;
  occupation_id?: string;
  annual_income_range?: string;
}

interface AdvancedFiltersProps {
  onApply: (filters: FilterState) => void;
  onClose: () => void;
}

export const AdvancedFilters = ({ onApply, onClose }: AdvancedFiltersProps) => {
  const [filters, setFilters] = useState<FilterState>({});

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
          <ReligionCasteDropdowns
            religionId={filters.religion_id || ''}
            casteId={filters.caste_id || ''}
            subCasteId={filters.sub_caste_id || ''}
            onReligionChange={(v) => setFilters({ ...filters, religion_id: v, caste_id: '', sub_caste_id: '' })}
            onCasteChange={(v) => setFilters({ ...filters, caste_id: v, sub_caste_id: '' })}
            onSubCasteChange={(v) => setFilters({ ...filters, sub_caste_id: v })}
          />
        </div>

        <Separator />

        {/* Astrology */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Astrology</Label>
          <AstrologyDropdowns
            rasiId={filters.rasi_id || ''}
            nakshatraId={filters.nakshatra_id || ''}
            onRasiChange={(v) => setFilters({ ...filters, rasi_id: v })}
            onNakshatraChange={(v) => setFilters({ ...filters, nakshatra_id: v })}
            showNote={false}
          />
        </div>

        <Separator />

        {/* Location */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Location</Label>
          <LocationDropdowns
            countryId={filters.country_id || ''}
            stateId={filters.state_id || ''}
            districtId={filters.district_id || ''}
            localBodyId={filters.local_body_id || ''}
            onCountryChange={(v) => setFilters({ ...filters, country_id: v || '', state_id: '', district_id: '', local_body_id: '' })}
            onStateChange={(v) => setFilters({ ...filters, state_id: v || '', district_id: '', local_body_id: '' })}
            onDistrictChange={(v) => setFilters({ ...filters, district_id: v || '', local_body_id: '' })}
            onLocalBodyChange={(v) => setFilters({ ...filters, local_body_id: v || '' })}
            onNRIChange={() => {}}
          />
        </div>

        <Separator />

        {/* Professional Details */}
        <div className="space-y-4">
          <Label className="text-lg font-semibold">Professional Details</Label>
          
          <EducationDropdown
            educationId={filters.education_id || ''}
            additionalDetails=""
            onEducationChange={(v) => setFilters({ ...filters, education_id: v || '' })}
            onAdditionalDetailsChange={() => {}}
          />

          <OccupationDropdown
            occupationId={filters.occupation_id || ''}
            occupationDetails=""
            annualIncomeRange={filters.annual_income_range || ''}
            onOccupationChange={(v) => setFilters({ ...filters, occupation_id: v || '' })}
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
