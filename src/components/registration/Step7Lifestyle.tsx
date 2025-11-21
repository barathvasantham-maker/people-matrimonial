import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Step7Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step7Lifestyle({ formData, onChange, errors }: Step7Props) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="food_preference" className="required">Diet / Food Preference</Label>
        <Select value={formData.food_preference || 'vegetarian'} onValueChange={(value) => onChange('food_preference', value)}>
          <SelectTrigger className={errors.food_preference ? 'border-destructive' : ''}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="vegetarian">Vegetarian</SelectItem>
            <SelectItem value="non_vegetarian">Non-Vegetarian</SelectItem>
            <SelectItem value="eggetarian">Eggetarian</SelectItem>
            <SelectItem value="vegan">Vegan</SelectItem>
          </SelectContent>
        </Select>
        {errors.food_preference && <p className="text-sm text-destructive">{errors.food_preference}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="smoking_habit" className="required">Smoking Habit</Label>
        <Select value={formData.smoking_habit || 'none'} onValueChange={(value) => onChange('smoking_habit', value)}>
          <SelectTrigger className={errors.smoking_habit ? 'border-destructive' : ''}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No</SelectItem>
            <SelectItem value="occasionally">Occasionally</SelectItem>
            <SelectItem value="yes">Yes</SelectItem>
          </SelectContent>
        </Select>
        {errors.smoking_habit && <p className="text-sm text-destructive">{errors.smoking_habit}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="drinking_habit" className="required">Drinking Habit</Label>
        <Select value={formData.drinking_habit || 'none'} onValueChange={(value) => onChange('drinking_habit', value)}>
          <SelectTrigger className={errors.drinking_habit ? 'border-destructive' : ''}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No</SelectItem>
            <SelectItem value="occasionally">Occasionally</SelectItem>
            <SelectItem value="yes">Yes</SelectItem>
          </SelectContent>
        </Select>
        {errors.drinking_habit && <p className="text-sm text-destructive">{errors.drinking_habit}</p>}
      </div>
    </div>
  );
}
