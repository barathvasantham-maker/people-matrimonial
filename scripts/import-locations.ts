import * as XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

interface LocationRow {
  state_name: string;
  state_code: string;
  state_type?: string;
  district_name?: string;
  district_short_code?: string;
}

async function importLocations() {
  console.log('Starting locations import...');

  // Read the Excel file
  const filePath = path.join(__dirname, 'india_states_districts_template.xlsx');
  const workbook = XLSX.readFile(filePath);
  
  const allData: LocationRow[] = [];

  // Process each sheet
  workbook.SheetNames.forEach(sheetName => {
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json<LocationRow>(worksheet);
    allData.push(...data);
  });

  console.log(`Found ${allData.length} rows to import`);

  // Clean and prepare data
  const cleanedData = allData
    .filter(row => row.state_name && row.state_code) // Filter out empty rows
    .map(row => ({
      state_name: row.state_name.trim(),
      state_code: row.state_code.trim(),
      state_type: row.state_type?.trim() || 'STATE',
      district_name: row.district_name?.trim() || null,
      district_short_code: row.district_short_code?.trim() || null,
    }));

  console.log(`Cleaned to ${cleanedData.length} valid rows`);

  // Insert in batches of 100
  const batchSize = 100;
  let imported = 0;
  let failed = 0;

  for (let i = 0; i < cleanedData.length; i += batchSize) {
    const batch = cleanedData.slice(i, i + batchSize);
    
    const { data, error } = await supabase
      .from('locations_master')
      .insert(batch)
      .select();

    if (error) {
      console.error(`Error importing batch ${i / batchSize + 1}:`, error);
      failed += batch.length;
    } else {
      imported += batch.length;
      console.log(`Imported batch ${i / batchSize + 1}: ${batch.length} rows`);
    }
  }

  console.log(`\nImport complete!`);
  console.log(`Successfully imported: ${imported} rows`);
  console.log(`Failed: ${failed} rows`);
}

importLocations().catch(console.error);
