import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Upload, Image as ImageIcon, X, Star } from 'lucide-react';

interface PhotoUploadProps {
  profileId: string;
  currentPhotos: string[];
  privacy: 'public' | 'blurred' | 'private';
  onPhotosUpdated: (photos: string[], privacy: 'public' | 'blurred' | 'private') => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

const PhotoUpload = ({ profileId, currentPhotos, privacy, onPhotosUpdated }: PhotoUploadProps) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [selectedPrivacy, setSelectedPrivacy] = useState(privacy);
  const [addWatermark, setAddWatermark] = useState(false);
  const [mainPhotoIndex, setMainPhotoIndex] = useState(0);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Only JPEG and PNG images are allowed';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File size must be less than 5MB';
    }
    return null;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    const validationError = validateFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setUploading(true);

    try {
      // Upload original to private bucket first
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${profileId}-${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('profile-photos-original')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL of original
      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos-original')
        .getPublicUrl(fileName);

      // Submit to moderation queue
      const { error: queueError } = await supabase
        .from('photo_moderation_queue')
        .insert({
          profile_id: profileId,
          image_url: publicUrl,
          submitted_by: user.id,
          status: 'pending'
        });

      if (queueError) throw queueError;

      toast.success('Photo submitted for approval');
      
      // Clear the file input
      event.target.value = '';
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async (index: number) => {
    const updatedPhotos = currentPhotos.filter((_, i) => i !== index);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ photos: updatedPhotos })
        .eq('id', profileId);

      if (error) throw error;

      toast.success('Photo removed');
      onPhotosUpdated(updatedPhotos, selectedPrivacy);
      
      // Update main photo index if needed
      if (mainPhotoIndex >= updatedPhotos.length) {
        setMainPhotoIndex(Math.max(0, updatedPhotos.length - 1));
      }
    } catch (error: any) {
      toast.error('Failed to remove photo');
    }
  };

  const handleSetMainPhoto = async (index: number) => {
    // Reorder photos array with selected photo first
    const reorderedPhotos = [
      currentPhotos[index],
      ...currentPhotos.filter((_, i) => i !== index)
    ];
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ photos: reorderedPhotos })
        .eq('id', profileId);

      if (error) throw error;

      toast.success('Main photo updated');
      setMainPhotoIndex(0);
      onPhotosUpdated(reorderedPhotos, selectedPrivacy);
    } catch (error: any) {
      toast.error('Failed to update main photo');
    }
  };

  const handlePrivacyUpdate = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ privacy: selectedPrivacy })
        .eq('id', profileId);

      if (error) throw error;

      toast.success('Privacy settings updated');
      onPhotosUpdated(currentPhotos, selectedPrivacy);
    } catch (error: any) {
      console.error('Privacy update error:', error);
      toast.error('Failed to update privacy settings');
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Profile Photos</h3>
          
          {/* Current Photos */}
          {currentPhotos.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mb-4">
              {currentPhotos.map((photo, index) => (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-muted group">
                  <img src={photo} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                  {index === 0 && (
                    <Badge className="absolute top-2 left-2 bg-primary">
                      <Star className="h-3 w-3 mr-1" />
                      Main
                    </Badge>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    {index !== 0 && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleSetMainPhoto(index)}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemovePhoto(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {currentPhotos.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No photos uploaded yet</p>
            </div>
          )}

          {/* Upload Button */}
          <div className="border-2 border-dashed rounded-lg p-6 text-center">
            <input
              type="file"
              id="photo-upload"
              className="hidden"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileUpload}
              disabled={uploading}
            />
            <label
              htmlFor="photo-upload"
              className="cursor-pointer flex flex-col items-center gap-2"
            >
              {uploading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                  <span>Uploading...</span>
                </div>
              ) : (
                <>
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    <p className="text-sm text-muted-foreground">Processing photo...</p>
                  </>
                ) : (
                  <>
                    <Upload className="h-12 w-12 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Click to upload photo</p>
                      <p className="text-sm text-muted-foreground">PNG, JPG, WEBP up to 10MB</p>
                    </div>
                  </>
                )}
              </div>
            </label>
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="space-y-4">
          <h4 className="font-semibold">Photo Privacy</h4>
          
          <RadioGroup value={selectedPrivacy} onValueChange={(value: any) => setSelectedPrivacy(value)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="public" id="public" />
              <Label htmlFor="public" className="cursor-pointer">
                <div>
                  <div className="font-medium">Public</div>
                  <div className="text-sm text-muted-foreground">
                    Photos visible to everyone
                  </div>
                </div>
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="blurred" id="blurred" />
              <Label htmlFor="blurred" className="cursor-pointer">
                <div>
                  <div className="font-medium">Blurred</div>
                  <div className="text-sm text-muted-foreground">
                    Photos blurred until contact is unlocked
                  </div>
                </div>
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="private" id="private" />
              <Label htmlFor="private" className="cursor-pointer">
                <div>
                  <div className="font-medium">Private</div>
                  <div className="text-sm text-muted-foreground">
                    Photos only visible after contact unlock
                  </div>
                </div>
              </Label>
            </div>
          </RadioGroup>

          {/* Watermark Option */}
          <div className="flex items-center justify-between">
            <Label htmlFor="watermark" className="cursor-pointer">
              <div>
                <div className="font-medium">Add Watermark</div>
                <div className="text-sm text-muted-foreground">
                  Add "YourBrand Matrimony" watermark
                </div>
              </div>
            </Label>
            <Switch
              id="watermark"
              checked={addWatermark}
              onCheckedChange={setAddWatermark}
            />
          </div>

          <Button onClick={handlePrivacyUpdate} className="w-full">
            Update Privacy Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PhotoUpload;
