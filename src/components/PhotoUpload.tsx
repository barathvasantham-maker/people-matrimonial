import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface PhotoUploadProps {
  profileId: string;
  currentPhotos: string[];
  privacy: 'public' | 'blurred' | 'private';
  onPhotosUpdated: (photos: string[], privacy: 'public' | 'blurred' | 'private') => void;
}

const PhotoUpload = ({ profileId, currentPhotos, privacy, onPhotosUpdated }: PhotoUploadProps) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [selectedPrivacy, setSelectedPrivacy] = useState(privacy);
  const [addWatermark, setAddWatermark] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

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

      // Call processing edge function
      const { data, error } = await supabase.functions.invoke('process-profile-photo', {
        body: {
          photoUrl: publicUrl,
          userId: user.id,
          profileId,
          privacy: selectedPrivacy,
          addWatermark,
        },
      });

      if (error) throw error;

      // Add processed photo URL to profile
      const newPhotoUrl = data.publicUrl || publicUrl;
      const updatedPhotos = [...currentPhotos, newPhotoUrl];
      
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          photos: updatedPhotos,
          privacy: selectedPrivacy,
        })
        .eq('id', profileId);

      if (updateError) throw updateError;

      toast.success('Photo uploaded successfully');
      onPhotosUpdated(updatedPhotos, selectedPrivacy);
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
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
                  <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        const updatedPhotos = currentPhotos.filter((_, i) => i !== index);
                        const { error } = await supabase
                          .from('profiles')
                          .update({ photos: updatedPhotos })
                          .eq('id', profileId);
                        if (!error) {
                          toast.success('Photo removed');
                          onPhotosUpdated(updatedPhotos, selectedPrivacy);
                        }
                      }}
                    >
                      Remove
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
          <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              id="photo-upload"
            />
            <label htmlFor="photo-upload" className={uploading ? "cursor-not-allowed" : "cursor-pointer"}>
              <div className="flex flex-col items-center gap-3">
                {uploading ? (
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
