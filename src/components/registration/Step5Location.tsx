import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Step5Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step5Location({ formData, onChange, errors }: Step5Props) {
  const [countries, setCountries] = useState<Array<{ id: string; name: string }>>([]);
  const [states, setStates] = useState<Array<{ id: string; name: string; country_id: string }>>([]);
  const [districts, setDistricts] = useState<Array<{ id: string; name: string; state_id: string }>>([]);

  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    if (formData.country_id) {
      fetchStates(formData.country_id);
    }
  }, [formData.country_id]);

  useEffect(() => {
    if (formData.state_id) {
      fetchDistricts(formData.state_id);
    }
  }, [formData.state_id]);

  const fetchCountries = async () => {
    const { data } = await supabase
      .from('countries_new')
      .select('id, name')
      .eq('is_active', true)
      .order('name');
    if (data) setCountries(data);
  };

  const fetchStates = async (countryId: string) => {
    const { data } = await supabase
      .from('states')
      .select('id, name, country_id')
      .eq('country_id', countryId)
      .eq('is_active', true)
      .order('name');
    if (data) setStates(data);
  };

  const fetchDistricts = async (stateId: string) => {
    const { data } = await supabase
      .from('districts')
      .select('id, name, state_id')
      .eq('state_id', stateId)
      .eq('is_active', true)
      .order('name');
    if (data) setDistricts(data);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Current Location</h3>
        
        <div className="space-y-2">
          <Label htmlFor="country_id" className="required">Country</Label>
          <Select 
            value={formData.country_id || ''} 
            onValueChange={(value) => {
              onChange('country_id', value);
              onChange('state_id', null);
              onChange('district_id', null);
              onChange('city', '');
            }}
          >
            <SelectTrigger className={errors.country_id ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country.id} value={country.id}>
                  {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.country_id && <p className="text-sm text-destructive">{errors.country_id}</p>}
        </div>

        {formData.country_id && (
          <div className="space-y-2">
            <Label htmlFor="state_id" className="required">State</Label>
            <Select 
              value={formData.state_id || ''} 
              onValueChange={(value) => {
                onChange('state_id', value);
                onChange('district_id', null);
              }}
            >
              <SelectTrigger className={errors.state_id ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                {states.map((state) => (
                  <SelectItem key={state.id} value={state.id}>
                    {state.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.state_id && <p className="text-sm text-destructive">{errors.state_id}</p>}
          </div>
        )}

        {formData.state_id && districts.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor="district_id">District</Label>
            <Select value={formData.district_id || ''} onValueChange={(value) => onChange('district_id', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select district" />
              </SelectTrigger>
              <SelectContent>
                {districts.map((district) => (
                  <SelectItem key={district.id} value={district.id}>
                    {district.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="city" className="required">City / Town</Label>
          <Input
            id="city"
            value={formData.city || ''}
            onChange={(e) => onChange('city', e.target.value)}
            placeholder="Enter your city or town"
            className={errors.city ? 'border-destructive' : ''}
          />
          {errors.city && <p className="text-sm text-destructive">{errors.city}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="citizenship">Citizenship</Label>
        <Input
          id="citizenship"
          value={formData.citizenship || ''}
          onChange={(e) => onChange('citizenship', e.target.value)}
          placeholder="e.g., Indian"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="residential_status">Residential Status</Label>
        <Select value={formData.residential_status || ''} onValueChange={(value) => onChange('residential_status', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="citizen">Citizen</SelectItem>
            <SelectItem value="permanent_resident">Permanent Resident</SelectItem>
            <SelectItem value="work_permit">Work Permit</SelectItem>
            <SelectItem value="student">Student Visa</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
