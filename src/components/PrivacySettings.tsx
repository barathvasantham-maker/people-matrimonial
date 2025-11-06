import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface PrivacySettingsProps {
  profileId: string;
  currentPrivacy: 'public' | 'blurred' | 'private';
  onUpdate?: () => void;
}

const PrivacySettings = ({ profileId, currentPrivacy, onUpdate }: PrivacySettingsProps) => {
  const { user } = useAuth();
  const [privacy, setPrivacy] = useState<'public' | 'blurred' | 'private'>(currentPrivacy);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ privacy })
        .eq('id', profileId)
        .eq('owner_user_id', user.id);

      if (error) throw error;

      toast.success('Privacy settings updated successfully');
      onUpdate?.();
    } catch (error: any) {
      console.error('Error updating privacy:', error);
      toast.error(error.message || 'Failed to update privacy settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Photo Privacy Settings</CardTitle>
        <CardDescription>
          Control who can see your profile photos and how they appear
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <RadioGroup value={privacy} onValueChange={(value) => setPrivacy(value as any)}>
          <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
            <RadioGroupItem value="public" id="public" />
            <div className="flex-1">
              <Label htmlFor="public" className="flex items-center gap-2 font-medium cursor-pointer">
                <Eye className="h-4 w-4 text-green-500" />
                Public
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Your photos are visible to everyone without restrictions. Best for maximum visibility.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
            <RadioGroupItem value="blurred" id="blurred" />
            <div className="flex-1">
              <Label htmlFor="blurred" className="flex items-center gap-2 font-medium cursor-pointer">
                <EyeOff className="h-4 w-4 text-orange-500" />
                Blurred
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Photos are shown blurred until someone unlocks your contact. Balances privacy with discoverability.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
            <RadioGroupItem value="private" id="private" />
            <div className="flex-1">
              <Label htmlFor="private" className="flex items-center gap-2 font-medium cursor-pointer">
                <Lock className="h-4 w-4 text-red-500" />
                Private
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Your profile and photos are hidden from public searches. Only visible to you and admins.
              </p>
            </div>
          </div>
        </RadioGroup>

        <div className="flex justify-end gap-3">
          <Button
            onClick={handleSave}
            disabled={saving || privacy === currentPrivacy}
          >
            {saving ? 'Saving...' : 'Save Privacy Settings'}
          </Button>
        </div>

        {privacy === 'blurred' && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-sm text-orange-900">
              <strong>Note:</strong> With blurred privacy, users can see your profile but photos will appear 
              blurred until they unlock your contact details.
            </p>
          </div>
        )}

        {privacy === 'private' && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-900">
              <strong>Warning:</strong> Private profiles are not shown in search results. 
              This significantly reduces your visibility on the platform.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PrivacySettings;
