import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Step8Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
}

export function Step8Horoscope({ formData, onChange, errors }: Step8Props) {
  const [rasis, setRasis] = useState<Array<{ id: string; name: string }>>([]);
  const [nakshatras, setNakshatras] = useState<Array<{ id: string; name: string }>>([]);
  const [doshams, setDoshams] = useState<Array<{ id: string; dosham_name: string }>>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchRasis();
    fetchNakshatras();
    fetchDoshams();
  }, []);

  const fetchRasis = async () => {
    const { data } = await supabase
      .from('rasis_new')
      .select('id, name')
      .eq('is_active', true)
      .order('order_index');
    if (data) setRasis(data);
  };

  const fetchNakshatras = async () => {
    const { data } = await supabase
      .from('nakshatras_new')
      .select('id, name')
      .eq('is_active', true)
      .order('order_index');
    if (data) setNakshatras(data);
  };

  const fetchDoshams = async () => {
    const { data } = await supabase
      .from('dosham_master')
      .select('id, dosham_name')
      .eq('is_active', true)
      .order('dosham_name');
    if (data) setDoshams(data);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or image file (JPG, PNG)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-horoscope.${fileExt}`;
      const filePath = `horoscopes/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-photos-public')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos-public')
        .getPublicUrl(filePath);

      onChange('astrology_chart_url', publicUrl);
      toast.success('Horoscope uploaded successfully');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('Failed to upload horoscope');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-muted/50 p-4 rounded-lg">
        <p className="text-sm text-muted-foreground">
          This section is for Hindu users. Please provide your horoscope details for better compatibility matching.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="rasi_id">Rasi / Moon Sign</Label>
        <Select value={formData.rasi_id || ''} onValueChange={(value) => onChange('rasi_id', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select rasi" />
          </SelectTrigger>
          <SelectContent>
            {rasis.map((rasi) => (
              <SelectItem key={rasi.id} value={rasi.id}>
                {rasi.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="nakshatra_id">Nakshatra / Star</Label>
        <Select value={formData.nakshatra_id || ''} onValueChange={(value) => onChange('nakshatra_id', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select nakshatra" />
          </SelectTrigger>
          <SelectContent>
            {nakshatras.map((nakshatra) => (
              <SelectItem key={nakshatra.id} value={nakshatra.id}>
                {nakshatra.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="gothram">Gothram (Optional)</Label>
        <Input
          id="gothram"
          type="text"
          value={formData.gothram || ''}
          onChange={(e) => onChange('gothram', e.target.value)}
          placeholder="Enter gothram"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="dosham_id">Dosham</Label>
        <Select value={formData.dosham_id || ''} onValueChange={(value) => onChange('dosham_id', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select dosham" />
          </SelectTrigger>
          <SelectContent>
            {doshams.map((dosham) => (
              <SelectItem key={dosham.id} value={dosham.id}>
                {dosham.dosham_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="horoscope_upload">Horoscope Chart Upload (Optional)</Label>
        <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
          {formData.astrology_chart_url ? (
            <div className="space-y-2">
              <p className="text-sm text-green-600">✓ Horoscope uploaded successfully</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onChange('astrology_chart_url', null)}
              >
                Remove
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Upload your horoscope chart</p>
              <p className="text-xs text-muted-foreground">PDF or Image (Max 5MB)</p>
              <Input
                id="horoscope_upload"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                disabled={uploading}
                className="mt-2"
              />
              {uploading && <p className="text-sm text-muted-foreground">Uploading...</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
