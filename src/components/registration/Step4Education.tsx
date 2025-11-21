import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Step4Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step4Education({ formData, onChange, errors }: Step4Props) {
  const [educationLevels, setEducationLevels] = useState<Array<{ id: string; name: string; group_name: string }>>([]);
  const [occupations, setOccupations] = useState<Array<{ id: string; name: string; category: string }>>([]);

  useEffect(() => {
    fetchEducationLevels();
    fetchOccupations();
  }, []);

  const fetchEducationLevels = async () => {
    const { data } = await supabase
      .from('education_levels')
      .select('id, name, group_name')
      .eq('is_active', true)
      .order('sort_order');
    if (data) setEducationLevels(data);
  };

  const fetchOccupations = async () => {
    const { data } = await supabase
      .from('occupations')
      .select('id, name, category')
      .eq('is_active', true)
      .order('name');
    if (data) setOccupations(data);
  };

  // Group occupations by category
  const occupationsByCategory = occupations.reduce((acc, occ) => {
    if (!acc[occ.category]) acc[occ.category] = [];
    acc[occ.category].push(occ);
    return acc;
  }, {} as Record<string, typeof occupations>);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="education_id" className="required">Highest Education</Label>
        <Select value={formData.education_id || ''} onValueChange={(value) => onChange('education_id', value)}>
          <SelectTrigger className={errors.education_id ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select education level" />
          </SelectTrigger>
          <SelectContent>
            {educationLevels.map((edu) => (
              <SelectItem key={edu.id} value={edu.id}>
                {edu.name} {edu.group_name && `(${edu.group_name})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.education_id && <p className="text-sm text-destructive">{errors.education_id}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="additional_education_details">Education in Detail (Optional)</Label>
        <Textarea
          id="additional_education_details"
          value={formData.additional_education_details || ''}
          onChange={(e) => onChange('additional_education_details', e.target.value)}
          placeholder="e.g., B.Tech in Computer Science from IIT Delhi, MBA from IIM Ahmedabad"
          rows={3}
          maxLength={500}
        />
        <p className="text-xs text-muted-foreground">
          {formData.additional_education_details?.length || 0}/500 characters
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="employment_type" className="required">Employed In</Label>
        <Select value={formData.employment_type || ''} onValueChange={(value) => onChange('employment_type', value)}>
          <SelectTrigger className={errors.employment_type ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select employment type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="government">Government</SelectItem>
            <SelectItem value="psu">PSU</SelectItem>
            <SelectItem value="private">Private Sector</SelectItem>
            <SelectItem value="business">Business / Self Employed</SelectItem>
            <SelectItem value="defense">Defense / Civil Services</SelectItem>
            <SelectItem value="not_working">Not Working</SelectItem>
          </SelectContent>
        </Select>
        {errors.employment_type && <p className="text-sm text-destructive">{errors.employment_type}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupation_id" className="required">Occupation</Label>
        <Select value={formData.occupation_id || ''} onValueChange={(value) => onChange('occupation_id', value)}>
          <SelectTrigger className={errors.occupation_id ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select occupation" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(occupationsByCategory).map(([category, occs]) => (
              <div key={category}>
                <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground bg-muted/50">
                  {category}
                </div>
                {occs.map((occ) => (
                  <SelectItem key={occ.id} value={occ.id}>
                    {occ.name}
                  </SelectItem>
                ))}
              </div>
            ))}
          </SelectContent>
        </Select>
        {errors.occupation_id && <p className="text-sm text-destructive">{errors.occupation_id}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupation_details">Occupation Details (Optional)</Label>
        <Textarea
          id="occupation_details"
          value={formData.occupation_details || ''}
          onChange={(e) => onChange('occupation_details', e.target.value)}
          placeholder="e.g., Software Engineer at Google, Senior Manager at TCS"
          rows={2}
          maxLength={300}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="annual_income_range" className="required">Annual Income</Label>
        <div className="grid grid-cols-2 gap-4">
          <Select value={formData.income_currency || 'INR'} onValueChange={(value) => onChange('income_currency', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INR">₹ INR</SelectItem>
              <SelectItem value="USD">$ USD</SelectItem>
              <SelectItem value="GBP">£ GBP</SelectItem>
              <SelectItem value="EUR">€ EUR</SelectItem>
              <SelectItem value="AED">AED</SelectItem>
            </SelectContent>
          </Select>
          <Select value={formData.annual_income_range || ''} onValueChange={(value) => onChange('annual_income_range', value)}>
            <SelectTrigger className={errors.annual_income_range ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0-2">0 - 2 Lakhs</SelectItem>
              <SelectItem value="2-4">2 - 4 Lakhs</SelectItem>
              <SelectItem value="4-7">4 - 7 Lakhs</SelectItem>
              <SelectItem value="7-10">7 - 10 Lakhs</SelectItem>
              <SelectItem value="10-15">10 - 15 Lakhs</SelectItem>
              <SelectItem value="15-20">15 - 20 Lakhs</SelectItem>
              <SelectItem value="20-30">20 - 30 Lakhs</SelectItem>
              <SelectItem value="30-50">30 - 50 Lakhs</SelectItem>
              <SelectItem value="50+">50 Lakhs+</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {errors.annual_income_range && <p className="text-sm text-destructive">{errors.annual_income_range}</p>}
      </div>
    </div>
  );
}
