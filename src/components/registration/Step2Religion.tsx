import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Step2Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step2Religion({ formData, onChange, errors }: Step2Props) {
  const [religions, setReligions] = useState<Array<{ id: string; name: string }>>([]);
  const [castes, setCastes] = useState<Array<{ id: string; name: string }>>([]);
  const [subCastes, setSubCastes] = useState<Array<{ id: string; name: string }>>([]);
  const [muslimSubdivisions, setMuslimSubdivisions] = useState<Array<{ id: string; subdivision_name: string }>>([]);
  const [christianDenominations, setChristianDenominations] = useState<Array<{ id: string; denomination_name: string }>>([]);
  const [jainSubcastes, setJainSubcastes] = useState<Array<{ id: string; subcaste_name: string }>>([]);
  const [parsiJewish, setParsiJewish] = useState<Array<{ id: string; community_name: string }>>([]);
  
  const selectedReligion = religions.find(r => r.id === formData.religion_id);

  useEffect(() => {
    fetchReligions();
    fetchMuslimSubdivisions();
    fetchChristianDenominations();
    fetchJainSubcastes();
    fetchParsiJewish();
  }, []);

  useEffect(() => {
    if (formData.religion_id) {
      fetchCastes(formData.religion_id);
    }
  }, [formData.religion_id]);

  useEffect(() => {
    if (formData.caste_id) {
      fetchSubCastes(formData.caste_id);
    }
  }, [formData.caste_id]);

  const fetchReligions = async () => {
    const { data } = await supabase
      .from('religions_new')
      .select('id, name')
      .eq('is_active', true)
      .order('name');
    if (data) setReligions(data);
  };

  const fetchCastes = async (religionId: string) => {
    const { data, error } = await supabase
      .from('castes')
      .select('id, name')
      .eq('religion_id', religionId)
      .is('parent_caste_id', null)
      .eq('is_active', true)
      .order('name');
    
    if (error) {
      console.error("Error loading castes:", error);
      setCastes([]);
    } else {
      // Deduplicate castes by name (keep first occurrence)
      const uniqueCastes = (data || []).filter(
        (caste, index, self) =>
          index === self.findIndex((c) => c.name === caste.name)
      );
      setCastes(uniqueCastes);
    }
  };

  const fetchSubCastes = async (casteId: string) => {
    const { data } = await supabase
      .from('castes')
      .select('id, name')
      .eq('parent_caste_id', casteId)
      .eq('is_active', true)
      .order('name');
    if (data) setSubCastes(data);
  };

  const fetchMuslimSubdivisions = async () => {
    const { data } = await supabase
      .from('muslim_subdivision_master')
      .select('id, subdivision_name')
      .eq('is_active', true)
      .order('subdivision_name');
    if (data) setMuslimSubdivisions(data);
  };

  const fetchChristianDenominations = async () => {
    const { data } = await supabase
      .from('christian_denomination_master')
      .select('id, denomination_name')
      .eq('is_active', true)
      .order('denomination_name');
    if (data) setChristianDenominations(data);
  };

  const fetchJainSubcastes = async () => {
    const { data } = await supabase
      .from('jain_subcaste_master')
      .select('id, subcaste_name')
      .eq('is_active', true)
      .order('subcaste_name');
    if (data) setJainSubcastes(data);
  };

  const fetchParsiJewish = async () => {
    const { data } = await supabase
      .from('parsi_jewish_master')
      .select('id, community_name')
      .eq('is_active', true)
      .order('community_name');
    if (data) setParsiJewish(data);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="religion_id" className="required">Religion</Label>
        <Select 
          value={formData.religion_id || ''} 
          onValueChange={(value) => {
            onChange('religion_id', value);
            // Clear caste selections when religion changes
            onChange('caste_id', null);
            onChange('sub_caste_id', null);
            onChange('muslim_subdivision_id', null);
            onChange('christian_denomination_id', null);
            onChange('jain_subcaste_id', null);
            onChange('parsi_jewish_id', null);
          }}
        >
          <SelectTrigger className={errors.religion_id ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select religion" />
          </SelectTrigger>
          <SelectContent>
            {religions.map((religion) => (
              <SelectItem key={religion.id} value={religion.id}>
                {religion.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.religion_id && <p className="text-sm text-destructive">{errors.religion_id}</p>}
      </div>

      {/* Hindu Caste Fields */}
      {selectedReligion?.name === 'Hindu' && (
        <>
          <div className="space-y-2">
            <Label htmlFor="caste_id" className="required">Caste</Label>
            <Select value={formData.caste_id || ''} onValueChange={(value) => {
              onChange('caste_id', value);
              onChange('sub_caste_id', null); // Clear subcaste when caste changes
            }}>
              <SelectTrigger className={errors.caste_id ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select caste" />
              </SelectTrigger>
              <SelectContent>
                {castes.map((caste) => (
                  <SelectItem key={caste.id} value={caste.id}>
                    {caste.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.caste_id && <p className="text-sm text-destructive">{errors.caste_id}</p>}
          </div>

          {formData.caste_id && subCastes.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="sub_caste_id">Sub-Caste (Optional)</Label>
              <Select value={formData.sub_caste_id || ''} onValueChange={(value) => onChange('sub_caste_id', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select sub-caste" />
                </SelectTrigger>
                <SelectContent>
                  {subCastes.map((subcaste) => (
                    <SelectItem key={subcaste.id} value={subcaste.id}>
                      {subcaste.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}

      {/* Muslim Subdivision */}
      {selectedReligion?.name === 'Muslim' && (
        <div className="space-y-2">
          <Label htmlFor="muslim_subdivision_id" className="required">Subdivision</Label>
          <Select value={formData.muslim_subdivision_id || ''} onValueChange={(value) => onChange('muslim_subdivision_id', value)}>
            <SelectTrigger className={errors.muslim_subdivision_id ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select subdivision" />
            </SelectTrigger>
            <SelectContent>
              {muslimSubdivisions.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.subdivision_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.muslim_subdivision_id && <p className="text-sm text-destructive">{errors.muslim_subdivision_id}</p>}
        </div>
      )}

      {/* Christian Denomination */}
      {selectedReligion?.name === 'Christian' && (
        <div className="space-y-2">
          <Label htmlFor="christian_denomination_id" className="required">Denomination</Label>
          <Select value={formData.christian_denomination_id || ''} onValueChange={(value) => onChange('christian_denomination_id', value)}>
            <SelectTrigger className={errors.christian_denomination_id ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select denomination" />
            </SelectTrigger>
            <SelectContent>
              {christianDenominations.map((denom) => (
                <SelectItem key={denom.id} value={denom.id}>
                  {denom.denomination_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.christian_denomination_id && <p className="text-sm text-destructive">{errors.christian_denomination_id}</p>}
        </div>
      )}

      {/* Jain Subcaste */}
      {selectedReligion?.name === 'Jain' && (
        <div className="space-y-2">
          <Label htmlFor="jain_subcaste_id" className="required">Subcaste</Label>
          <Select value={formData.jain_subcaste_id || ''} onValueChange={(value) => onChange('jain_subcaste_id', value)}>
            <SelectTrigger className={errors.jain_subcaste_id ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select subcaste" />
            </SelectTrigger>
            <SelectContent>
              {jainSubcastes.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.subcaste_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.jain_subcaste_id && <p className="text-sm text-destructive">{errors.jain_subcaste_id}</p>}
        </div>
      )}

      {/* Parsi/Jewish Community */}
      {(selectedReligion?.name === 'Parsi' || selectedReligion?.name === 'Jewish') && (
        <div className="space-y-2">
          <Label htmlFor="parsi_jewish_id" className="required">Community</Label>
          <Select value={formData.parsi_jewish_id || ''} onValueChange={(value) => onChange('parsi_jewish_id', value)}>
            <SelectTrigger className={errors.parsi_jewish_id ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select community" />
            </SelectTrigger>
            <SelectContent>
              {parsiJewish.map((comm) => (
                <SelectItem key={comm.id} value={comm.id}>
                  {comm.community_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.parsi_jewish_id && <p className="text-sm text-destructive">{errors.parsi_jewish_id}</p>}
        </div>
      )}

      <div className="flex items-center space-x-2 pt-4">
        <Checkbox
          id="willing_inter_community"
          checked={formData.willing_inter_community || false}
          onCheckedChange={(checked) => onChange('willing_inter_community', checked)}
        />
        <label
          htmlFor="willing_inter_community"
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
        >
          Willing to marry from other communities also
        </label>
      </div>
    </div>
  );
}
