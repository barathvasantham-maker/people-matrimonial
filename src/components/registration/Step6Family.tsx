import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

interface Step6Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step6Family({ formData, onChange, errors }: Step6Props) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="family_type" className="required">Family Type</Label>
        <Select value={formData.family_type || ''} onValueChange={(value) => onChange('family_type', value)}>
          <SelectTrigger className={errors.family_type ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="joint">Joint Family</SelectItem>
            <SelectItem value="nuclear">Nuclear Family</SelectItem>
          </SelectContent>
        </Select>
        {errors.family_type && <p className="text-sm text-destructive">{errors.family_type}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="family_status" className="required">Family Status</Label>
        <Select value={formData.family_status || ''} onValueChange={(value) => onChange('family_status', value)}>
          <SelectTrigger className={errors.family_status ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="middle_class">Middle Class</SelectItem>
            <SelectItem value="upper_middle">Upper Middle Class</SelectItem>
            <SelectItem value="rich">Rich / Affluent</SelectItem>
          </SelectContent>
        </Select>
        {errors.family_status && <p className="text-sm text-destructive">{errors.family_status}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="family_values" className="required">Family Values</Label>
        <Select value={formData.family_values || ''} onValueChange={(value) => onChange('family_values', value)}>
          <SelectTrigger className={errors.family_values ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="traditional">Traditional</SelectItem>
            <SelectItem value="moderate">Moderate</SelectItem>
            <SelectItem value="liberal">Liberal</SelectItem>
          </SelectContent>
        </Select>
        {errors.family_values && <p className="text-sm text-destructive">{errors.family_values}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="father_occupation">Father's Occupation</Label>
        <Input
          id="father_occupation"
          value={formData.father_occupation || ''}
          onChange={(e) => onChange('father_occupation', e.target.value)}
          placeholder="e.g., Retired Bank Manager, Business Owner"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="mother_occupation">Mother's Occupation</Label>
        <Input
          id="mother_occupation"
          value={formData.mother_occupation || ''}
          onChange={(e) => onChange('mother_occupation', e.target.value)}
          placeholder="e.g., Homemaker, Teacher"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h4 className="font-semibold">Brothers</h4>
          <div className="space-y-2">
            <Label htmlFor="brothers_married">Married</Label>
            <Select 
              value={formData.brothers_married?.toString() || '0'} 
              onValueChange={(value) => onChange('brothers_married', parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5].map(num => (
                  <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {formData.brothers_married > 0 && (
            <div className="space-y-2">
              <Label htmlFor="brothers_married_children">Children of Married Brothers</Label>
              <Select 
                value={formData.brothers_married_children?.toString() || '0'} 
                onValueChange={(value) => onChange('brothers_married_children', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                    <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="brothers_unmarried">Unmarried</Label>
            <Select 
              value={formData.brothers_unmarried?.toString() || '0'} 
              onValueChange={(value) => onChange('brothers_unmarried', parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5].map(num => (
                  <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold">Sisters</h4>
          <div className="space-y-2">
            <Label htmlFor="sisters_married">Married</Label>
            <Select 
              value={formData.sisters_married?.toString() || '0'} 
              onValueChange={(value) => onChange('sisters_married', parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5].map(num => (
                  <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {formData.sisters_married > 0 && (
            <div className="space-y-2">
              <Label htmlFor="sisters_married_children">Children of Married Sisters</Label>
              <Select 
                value={formData.sisters_married_children?.toString() || '0'} 
                onValueChange={(value) => onChange('sisters_married_children', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                    <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="sisters_unmarried">Unmarried</Label>
            <Select 
              value={formData.sisters_unmarried?.toString() || '0'} 
              onValueChange={(value) => onChange('sisters_unmarried', parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5].map(num => (
                  <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
