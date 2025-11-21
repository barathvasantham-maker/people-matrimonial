import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload, X, Star } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';

interface Step9Props {
  formData: any;
  onChange: (field: string, value: any) => void;
  errors: Record<string, string>;
  photos: string[];
  setPhotos: (photos: string[]) => void;
  profilePhotoIndex: number;
  setProfilePhotoIndex: (index: number) => void;
}

export function Step9PhotosReview({ 
  formData, 
  onChange, 
  errors, 
  photos, 
  setPhotos,
  profilePhotoIndex,
  setProfilePhotoIndex
}: Step9Props) {
  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (photos.length + files.length > 5) {
      toast.error('You can upload maximum 5 photos');
      return;
    }

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Validate file type
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name} is not an image file`);
          continue;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is too large (max 5MB)`);
          continue;
        }

        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${i}.${fileExt}`;
        const filePath = `profile-photos/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('profile-photos-public')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('profile-photos-public')
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }

      setPhotos([...photos, ...uploadedUrls]);
      toast.success(`${uploadedUrls.length} photo(s) uploaded successfully`);
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('Failed to upload photos');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    setPhotos(newPhotos);
    if (profilePhotoIndex === index) {
      setProfilePhotoIndex(0);
    } else if (profilePhotoIndex > index) {
      setProfilePhotoIndex(profilePhotoIndex - 1);
    }
  };

  return (
    <div className="space-y-8">
      {/* Photo Upload Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Upload Profile Photos</h3>
        <p className="text-sm text-muted-foreground">
          Upload 3-5 clear photos. The first photo will be your profile picture.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {photos.map((photo, index) => (
            <div key={index} className="relative group">
              <img
                src={photo}
                alt={`Profile ${index + 1}`}
                className="w-full h-48 object-cover rounded-lg border-2 border-border"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setProfilePhotoIndex(index)}
                className={`absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm text-foreground rounded-full p-1.5 ${
                  profilePhotoIndex === index ? 'text-yellow-500' : 'text-muted-foreground'
                }`}
              >
                <Star className="h-4 w-4" fill={profilePhotoIndex === index ? 'currentColor' : 'none'} />
              </button>
              {profilePhotoIndex === index && (
                <div className="absolute bottom-2 right-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                  Profile Photo
                </div>
              )}
            </div>
          ))}

          {photos.length < 5 && (
            <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-border rounded-lg hover:border-primary/50 cursor-pointer transition-colors">
              <Upload className="h-8 w-8 text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground">Upload Photo</span>
              <Input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
                multiple
              />
            </label>
          )}
        </div>

        {uploading && <p className="text-sm text-muted-foreground">Uploading photos...</p>}
        {photos.length < 3 && (
          <p className="text-sm text-destructive">Please upload at least 3 photos</p>
        )}
      </div>

      {/* Profile Summary */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Profile Summary</h3>
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Name:</p>
                <p className="font-medium">{formData.full_name || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Age:</p>
                <p className="font-medium">
                  {formData.date_of_birth 
                    ? `${new Date().getFullYear() - new Date(formData.date_of_birth).getFullYear()} years`
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Gender:</p>
                <p className="font-medium capitalize">{formData.gender || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Height:</p>
                <p className="font-medium">{formData.height_cm ? `${formData.height_cm} cm` : '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Marital Status:</p>
                <p className="font-medium capitalize">{formData.marital_status?.replace('_', ' ') || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Mother Tongue:</p>
                <p className="font-medium">{formData.mother_tongue || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Education:</p>
                <p className="font-medium">{formData.education_name || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Occupation:</p>
                <p className="font-medium">{formData.occupation_name || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Location:</p>
                <p className="font-medium">{formData.city || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Diet:</p>
                <p className="font-medium capitalize">{formData.food_preference?.replace('_', ' ') || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Terms & Conditions */}
      <div className="space-y-4">
        <div className="flex items-start space-x-2">
          <Checkbox
            id="accept_terms"
            checked={formData.accept_terms || false}
            onCheckedChange={(checked) => onChange('accept_terms', checked)}
          />
          <label
            htmlFor="accept_terms"
            className="text-sm leading-relaxed cursor-pointer"
          >
            I accept the{' '}
            <a href="#" className="text-primary hover:underline">
              Terms & Conditions
            </a>{' '}
            and{' '}
            <a href="#" className="text-primary hover:underline">
              Privacy Policy
            </a>
            . I understand that my profile will be reviewed before activation.
          </label>
        </div>
        {errors.accept_terms && (
          <p className="text-sm text-destructive">{errors.accept_terms}</p>
        )}
      </div>
    </div>
  );
}
