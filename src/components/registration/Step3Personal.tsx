import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Step3Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step3Personal({ formData, onChange, errors }: Step3Props) {
  const [motherTongues, setMotherTongues] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetchMotherTongues();
  }, []);

  const fetchMotherTongues = async () => {
    const { data } = await supabase
      .from('mother_tongue_master')
      .select('id, name')
      .eq('is_active', true)
      .order('name');
    if (data) setMotherTongues(data);
  };

  // Generate height options (120cm to 220cm)
  const heightOptions = [];
  for (let cm = 120; cm <= 220; cm++) {
    const feet = Math.floor(cm / 30.48);
    const inches = Math.round(((cm / 30.48) - feet) * 12);
    heightOptions.push({
      cm,
      display: `${feet}' ${inches}" (${cm} cm)`
    });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="marital_status" className="required">Marital Status</Label>
        <Select 
          value={formData.marital_status} 
          onValueChange={(value) => {
            onChange('marital_status', value);
            if (value === 'never_married') {
              onChange('children_status', 'none');
              onChange('children_living_with', null);
            }
          }}
        >
          <SelectTrigger className={errors.marital_status ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="never_married">Never Married</SelectItem>
            <SelectItem value="widowed">Widowed</SelectItem>
            <SelectItem value="divorced">Divorced</SelectItem>
            <SelectItem value="separated">Awaiting Divorce</SelectItem>
          </SelectContent>
        </Select>
        {errors.marital_status && <p className="text-sm text-destructive">{errors.marital_status}</p>}
      </div>

      {formData.marital_status && formData.marital_status !== 'never_married' && (
        <>
          <div className="space-y-2">
            <Label htmlFor="children_status">Number of Children</Label>
            <Select value={formData.children_status || 'none'} onValueChange={(value) => onChange('children_status', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Children</SelectItem>
                <SelectItem value="one">1 Child</SelectItem>
                <SelectItem value="two">2 Children</SelectItem>
                <SelectItem value="three_plus">3+ Children</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.children_status && formData.children_status !== 'none' && (
            <div className="space-y-2">
              <Label htmlFor="children_living_with">Children Living With Me</Label>
              <Select value={formData.children_living_with || ''} onValueChange={(value) => onChange('children_living_with', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}

      <div className="space-y-2">
        <Label htmlFor="height_cm" className="required">Height</Label>
        <Select value={formData.height_cm?.toString() || ''} onValueChange={(value) => onChange('height_cm', parseInt(value))}>
          <SelectTrigger className={errors.height_cm ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select height" />
          </SelectTrigger>
          <SelectContent>
            {heightOptions.map((option) => (
              <SelectItem key={option.cm} value={option.cm.toString()}>
                {option.display}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.height_cm && <p className="text-sm text-destructive">{errors.height_cm}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="body_type">Body Type</Label>
          <Select value={formData.body_type || ''} onValueChange={(value) => onChange('body_type', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="slim">Slim</SelectItem>
              <SelectItem value="average">Average</SelectItem>
              <SelectItem value="athletic">Athletic</SelectItem>
              <SelectItem value="heavy">Heavy</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="complexion">Complexion</Label>
          <Select value={formData.complexion || ''} onValueChange={(value) => onChange('complexion', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="very_fair">Very Fair</SelectItem>
              <SelectItem value="fair">Fair</SelectItem>
              <SelectItem value="wheatish">Wheatish</SelectItem>
              <SelectItem value="wheatish_brown">Wheatish Brown</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="mother_tongue_id" className="required">Mother Tongue</Label>
        <Select value={formData.mother_tongue_id || ''} onValueChange={(value) => onChange('mother_tongue_id', value)}>
          <SelectTrigger className={errors.mother_tongue_id ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select mother tongue" />
          </SelectTrigger>
          <SelectContent className="max-h-[300px] overflow-y-auto">
            {motherTongues.map((mt) => (
              <SelectItem key={mt.id} value={mt.id}>
                {mt.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.mother_tongue_id && <p className="text-sm text-destructive">{errors.mother_tongue_id}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="physical_condition" className="required">Physical Status</Label>
        <Select value={formData.physical_condition || 'Normal'} onValueChange={(value) => onChange('physical_condition', value)}>
          <SelectTrigger className={errors.physical_condition ? 'border-destructive' : ''}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Normal">Normal</SelectItem>
            <SelectItem value="Physically Challenged">Physically Challenged</SelectItem>
          </SelectContent>
        </Select>
        {errors.physical_condition && <p className="text-sm text-destructive">{errors.physical_condition}</p>}
      </div>
    </div>
  );
}
