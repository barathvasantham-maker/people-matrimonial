import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Save, DollarSign } from 'lucide-react';

const Configs = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [configs, setConfigs] = useState({
    per_contact_price_minor_units: 9900,
    agent_commission_pct: 30,
    min_payout_threshold_minor_units: 50000,
    supported_currencies: ['INR'],
  });

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    const keys = [
      'per_contact_price_minor_units',
      'agent_commission_pct',
      'min_payout_threshold_minor_units',
      'supported_currencies',
    ];

    const { data } = await supabase
      .from('configs')
      .select('key, value_json')
      .in('key', keys);

    if (data) {
      const configMap: any = { ...configs };
      data.forEach((config) => {
        if (config.key === 'supported_currencies') {
          configMap[config.key] = JSON.parse(config.value_json as string);
        } else {
          configMap[config.key] = parseInt(config.value_json as string);
        }
      });
      setConfigs(configMap);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      // Update each config
      const updates = [
        {
          key: 'per_contact_price_minor_units',
          value_json: configs.per_contact_price_minor_units.toString(),
        },
        {
          key: 'agent_commission_pct',
          value_json: configs.agent_commission_pct.toString(),
        },
        {
          key: 'min_payout_threshold_minor_units',
          value_json: configs.min_payout_threshold_minor_units.toString(),
        },
        {
          key: 'supported_currencies',
          value_json: JSON.stringify(configs.supported_currencies),
        },
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('configs')
          .upsert({
            key: update.key,
            value_json: update.value_json,
          }, {
            onConflict: 'key',
          });

        if (error) throw error;
      }

      toast.success('Configuration saved successfully');
    } catch (error: any) {
      console.error('Error saving configs:', error);
      toast.error(error.message || 'Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (minorUnits: number) => {
    return `₹${(minorUnits / 100).toFixed(2)}`;
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Platform Configuration</h1>
        <p className="text-muted-foreground">Manage global platform settings</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        {/* Pricing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Pricing Settings
            </CardTitle>
            <CardDescription>Configure contact unlock pricing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="price">Per Contact Price (₹)</Label>
              <div className="flex items-center gap-3 mt-2">
                <Input
                  id="price"
                  type="number"
                  value={configs.per_contact_price_minor_units / 100}
                  onChange={(e) =>
                    setConfigs({
                      ...configs,
                      per_contact_price_minor_units: Math.round(parseFloat(e.target.value) * 100),
                    })
                  }
                  step="0.01"
                />
                <span className="text-sm text-muted-foreground min-w-24">
                  {formatCurrency(configs.per_contact_price_minor_units)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Price charged to users for unlocking contact details
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Commission */}
        <Card>
          <CardHeader>
            <CardTitle>Commission Settings</CardTitle>
            <CardDescription>Default agent commission rate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="commission">Agent Commission (%)</Label>
              <div className="flex items-center gap-3 mt-2">
                <Input
                  id="commission"
                  type="number"
                  value={configs.agent_commission_pct}
                  onChange={(e) =>
                    setConfigs({
                      ...configs,
                      agent_commission_pct: parseInt(e.target.value),
                    })
                  }
                  min="0"
                  max="100"
                />
                <span className="text-sm text-muted-foreground">{configs.agent_commission_pct}%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Default commission paid to agents per unlock (can be overridden per agent)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Payouts */}
        <Card>
          <CardHeader>
            <CardTitle>Payout Settings</CardTitle>
            <CardDescription>Minimum withdrawal amount</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="threshold">Minimum Payout Threshold (₹)</Label>
              <div className="flex items-center gap-3 mt-2">
                <Input
                  id="threshold"
                  type="number"
                  value={configs.min_payout_threshold_minor_units / 100}
                  onChange={(e) =>
                    setConfigs({
                      ...configs,
                      min_payout_threshold_minor_units: Math.round(parseFloat(e.target.value) * 100),
                    })
                  }
                  step="0.01"
                />
                <span className="text-sm text-muted-foreground min-w-24">
                  {formatCurrency(configs.min_payout_threshold_minor_units)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Minimum balance required to request a payout
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Currencies */}
        <Card>
          <CardHeader>
            <CardTitle>Currency Settings</CardTitle>
            <CardDescription>Supported payment currencies</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="currencies">Supported Currencies</Label>
              <Input
                id="currencies"
                value={configs.supported_currencies.join(', ')}
                onChange={(e) =>
                  setConfigs({
                    ...configs,
                    supported_currencies: e.target.value.split(',').map((c) => c.trim()),
                  })
                }
                placeholder="INR, USD, EUR"
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Comma-separated list of currency codes (e.g., INR, USD)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving} size="lg">
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Configs;
