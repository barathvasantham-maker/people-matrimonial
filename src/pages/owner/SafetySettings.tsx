import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Shield, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface SafetyConfig {
  auto_moderate_messages: boolean;
  require_photo_approval: boolean;
  require_profile_edit_approval: boolean;
  min_profile_age: number;
  max_report_threshold: number;
  blocked_words: string[];
}

export default function SafetySettings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState<SafetyConfig>({
    auto_moderate_messages: true,
    require_photo_approval: true,
    require_profile_edit_approval: false,
    min_profile_age: 18,
    max_report_threshold: 3,
    blocked_words: [],
  });
  const [blockedWordsText, setBlockedWordsText] = useState("");

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('configs')
      .select('value_json')
      .eq('key', 'safety')
      .single();

    if (!error && data && data.value_json) {
      const safetyConfig = data.value_json as unknown as SafetyConfig;
      setConfig(safetyConfig);
      setBlockedWordsText(safetyConfig.blocked_words?.join(', ') || '');
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const updatedConfig = {
      ...config,
      blocked_words: blockedWordsText.split(',').map(w => w.trim()).filter(w => w),
    };

    const { error } = await supabase
      .from('configs')
      .update({ value_json: updatedConfig })
      .eq('key', 'safety');

    if (error) {
      toast.error('Failed to save settings');
      console.error(error);
    } else {
      toast.success('Safety settings updated successfully');
      setConfig(updatedConfig);
    }
    setSaving(false);
  };

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/owner')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <Shield className="h-8 w-8" />
            Safety Settings
          </h1>
          <p className="text-muted-foreground">Configure platform-wide safety and moderation policies</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Moderation Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-moderate Messages</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically flag and filter inappropriate messages
                  </p>
                </div>
                <Switch
                  checked={config.auto_moderate_messages}
                  onCheckedChange={(checked) => 
                    setConfig({ ...config, auto_moderate_messages: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Require Photo Approval</Label>
                  <p className="text-sm text-muted-foreground">
                    All profile photos must be approved before being visible
                  </p>
                </div>
                <Switch
                  checked={config.require_photo_approval}
                  onCheckedChange={(checked) => 
                    setConfig({ ...config, require_photo_approval: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Require Profile Edit Approval</Label>
                  <p className="text-sm text-muted-foreground">
                    Profile changes must be reviewed before being applied
                  </p>
                </div>
                <Switch
                  checked={config.require_profile_edit_approval}
                  onCheckedChange={(checked) => 
                    setConfig({ ...config, require_profile_edit_approval: checked })
                  }
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Age & Reporting</h3>
            <div className="space-y-4">
              <div>
                <Label>Minimum Profile Age</Label>
                <Input
                  type="number"
                  value={config.min_profile_age}
                  onChange={(e) => 
                    setConfig({ ...config, min_profile_age: parseInt(e.target.value) || 18 })
                  }
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Minimum age requirement for creating profiles
                </p>
              </div>

              <div>
                <Label>Maximum Report Threshold</Label>
                <Input
                  type="number"
                  value={config.max_report_threshold}
                  onChange={(e) => 
                    setConfig({ ...config, max_report_threshold: parseInt(e.target.value) || 3 })
                  }
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Number of reports before automatic suspension
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Content Filtering</h3>
            <div>
              <Label>Blocked Words (comma-separated)</Label>
              <Textarea
                value={blockedWordsText}
                onChange={(e) => setBlockedWordsText(e.target.value)}
                placeholder="word1, word2, word3"
                className="mt-1 min-h-[100px]"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Words and phrases to automatically flag in messages and profiles
              </p>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
