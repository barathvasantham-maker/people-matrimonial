import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Step1Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step1BasicInfo({ formData, onChange, errors }: Step1Props) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="profile_created_by" className="required">Profile for</Label>
        <Select value={formData.profile_created_by} onValueChange={(value) => onChange('profile_created_by', value)}>
          <SelectTrigger className={errors.profile_created_by ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Myself">Myself</SelectItem>
            <SelectItem value="Son">Son</SelectItem>
            <SelectItem value="Daughter">Daughter</SelectItem>
            <SelectItem value="Brother">Brother</SelectItem>
            <SelectItem value="Sister">Sister</SelectItem>
            <SelectItem value="Relative">Relative</SelectItem>
            <SelectItem value="Friend">Friend</SelectItem>
          </SelectContent>
        </Select>
        {errors.profile_created_by && <p className="text-sm text-destructive">{errors.profile_created_by}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="full_name" className="required">Full Name</Label>
        <Input
          id="full_name"
          value={formData.full_name || ''}
          onChange={(e) => onChange('full_name', e.target.value)}
          placeholder="Enter full name"
          className={errors.full_name ? 'border-destructive' : ''}
        />
        {errors.full_name && <p className="text-sm text-destructive">{errors.full_name}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="gender" className="required">Gender</Label>
          <Select value={formData.gender} onValueChange={(value) => onChange('gender', value)}>
            <SelectTrigger className={errors.gender ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
          {errors.gender && <p className="text-sm text-destructive">{errors.gender}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="date_of_birth" className="required">Date of Birth</Label>
          <Input
            id="date_of_birth"
            type="date"
            value={formData.date_of_birth}
            onChange={(e) => onChange('date_of_birth', e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className={errors.date_of_birth ? 'border-destructive' : ''}
          />
          {errors.date_of_birth && <p className="text-sm text-destructive">{errors.date_of_birth}</p>}
          {formData.date_of_birth && (
            <p className="text-sm text-muted-foreground">
              Age: {new Date().getFullYear() - new Date(formData.date_of_birth).getFullYear()} years
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="mobile" className="required">Mobile Number</Label>
        <div className="flex gap-2">
          <Select value={formData.country_code || '+91'} onValueChange={(value) => onChange('country_code', value)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="+91">+91 (IN)</SelectItem>
              <SelectItem value="+1">+1 (US)</SelectItem>
              <SelectItem value="+44">+44 (UK)</SelectItem>
              <SelectItem value="+971">+971 (UAE)</SelectItem>
              <SelectItem value="+65">+65 (SG)</SelectItem>
            </SelectContent>
          </Select>
          <Input
            id="mobile"
            value={formData.mobile || ''}
            onChange={(e) => onChange('mobile', e.target.value.replace(/\D/g, ''))}
            placeholder="Enter mobile number"
            maxLength={10}
            className={errors.mobile ? 'border-destructive' : ''}
          />
        </div>
        {errors.mobile && <p className="text-sm text-destructive">{errors.mobile}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="required">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.email || ''}
          onChange={(e) => onChange('email', e.target.value)}
          placeholder="your.email@example.com"
          className={errors.email ? 'border-destructive' : ''}
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="password" className="required">Password</Label>
          <Input
            id="password"
            type="password"
            value={formData.password || ''}
            onChange={(e) => onChange('password', e.target.value)}
            placeholder="Enter password"
            className={errors.password ? 'border-destructive' : ''}
          />
          {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm_password" className="required">Confirm Password</Label>
          <Input
            id="confirm_password"
            type="password"
            value={formData.confirm_password || ''}
            onChange={(e) => onChange('confirm_password', e.target.value)}
            placeholder="Re-enter password"
            className={errors.confirm_password ? 'border-destructive' : ''}
          />
          {errors.confirm_password && <p className="text-sm text-destructive">{errors.confirm_password}</p>}
        </div>
      </div>
    </div>
  );
}
