import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

const ImportLocations = () => {
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [stats, setStats] = useState<{ imported: number; failed: number } | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setProgress('Reading Excel file...');
    setStats(null);

    try {
      // Read Excel file
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      
      const allData: any[] = [];
      
      // Process each sheet
      workbook.SheetNames.forEach(sheetName => {
        const worksheet = workbook.Sheets[sheetName];
        const sheetData = XLSX.utils.sheet_to_json(worksheet);
        allData.push(...sheetData);
      });

      setProgress(`Found ${allData.length} rows. Processing...`);

      // Clean and prepare data
      const cleanedData = allData
        .filter((row: any) => row.state_name && row.state_code)
        .map((row: any) => ({
          state_name: row.state_name?.toString().trim(),
          state_code: row.state_code?.toString().trim(),
          state_type: row.state_type?.toString().trim() || 'STATE',
          district_name: row.district_name?.toString().trim() || null,
          district_short_code: row.district_short_code?.toString().trim() || null,
        }));

      setProgress(`Cleaned ${cleanedData.length} valid rows. Importing...`);

      // Import in batches of 50
      const batchSize = 50;
      let imported = 0;
      let failed = 0;

      for (let i = 0; i < cleanedData.length; i += batchSize) {
        const batch = cleanedData.slice(i, i + batchSize);
        setProgress(`Importing batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(cleanedData.length / batchSize)}...`);

        const { error } = await supabase
          .from('locations_master')
          .insert(batch);

        if (error) {
          console.error('Error importing batch:', error);
          failed += batch.length;
        } else {
          imported += batch.length;
        }
      }

      setStats({ imported, failed });
      
      if (failed === 0) {
        toast.success(`Successfully imported ${imported} locations!`);
        setProgress('Import completed successfully! ✓');
      } else {
        toast.warning(`Import completed with ${failed} failures. Check console for details.`);
        setProgress(`Import completed: ${imported} succeeded, ${failed} failed`);
      }
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Failed to import locations. Check console for details.');
      setProgress('Import failed. See console for details.');
    } finally {
      setImporting(false);
    }
  };

  const handleClearData = async () => {
    if (!confirm('Are you sure you want to delete all location data? This cannot be undone.')) {
      return;
    }

    setImporting(true);
    setProgress('Clearing all location data...');

    try {
      const { error } = await supabase
        .from('locations_master')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

      if (error) throw error;

      toast.success('All location data cleared successfully');
      setProgress('Data cleared successfully');
      setStats(null);
    } catch (error) {
      console.error('Clear error:', error);
      toast.error('Failed to clear location data');
      setProgress('Clear failed');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-6 h-6" />
              Import Location Data
            </CardTitle>
            <CardDescription>
              Upload the Excel file containing state and district data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  disabled={importing}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="space-y-2">
                    <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                    <div className="text-sm text-muted-foreground">
                      Click to upload Excel file
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Accepts .xlsx or .xls files
                    </div>
                  </div>
                </label>
              </div>

              {progress && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium">{progress}</p>
                </div>
              )}

              {stats && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-semibold">Imported</span>
                    </div>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-300 mt-2">
                      {stats.imported}
                    </p>
                  </div>
                  <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                    <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-semibold">Failed</span>
                    </div>
                    <p className="text-2xl font-bold text-red-700 dark:text-red-300 mt-2">
                      {stats.failed}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t">
              <Button
                variant="destructive"
                onClick={handleClearData}
                disabled={importing}
              >
                Clear All Location Data
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>1. Click the upload area above</p>
            <p>2. Select your Excel file (india_states_districts_template.xlsx)</p>
            <p>3. Wait for the import to complete</p>
            <p>4. Refresh your app to see states and districts in dropdowns</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImportLocations;
