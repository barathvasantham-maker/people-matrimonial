// export-data.js
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://nsmvenvijsntictleipt.supabase.co';
const supabaseAnonKey = 'eyJpc3MiOiJzdXBhYmFzZSIsInRlZiI6Im5zbXZlbnZpanNudGljdGxlaXB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzk3MjAwMDAsImV4cCI6MjA1NTI5NjAwMH0.pC3MiOuzdXBhYmFzZSIsInJlZiI6Im5zbXZlbnZpanNudGljdGljdF90eXBlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNzM5NzIwMDAwfQ.0d2z8Z7v9v9v9v9v9v9v9v9v9v9v9v9v9v9v9v9v9v8';

const supabase = createClient(supabaseUrl, supabaseKey);

// Export profiles
async function exportProfiles() {
  const { data, error } = await supabase.from('profiles').select('*');
  if (error) {
    console.error('Error:', error);
    return;
  }
  require('fs').writeFileSync('profiles-export.json', JSON.stringify(data, null, 2));
  console.log('✅ Profiles exported to profiles-export.json');
}

// Export auth users (if needed for migration)
async function exportUsers() {
  const { data, error } = await supabase.auth.admin.listUsers();
  if (error) {
    console.error('Error (auth admin needs service key — skip if not needed):', error);
    return;
  }
  require('fs').writeFileSync('users-export.json', JSON.stringify(data, null, 2));
  console.log('✅ Users exported to users-export.json');
}

// Export storage photos (list files)
async function exportStorage() {
  const { data, error } = await supabase.storage.from('photos').list(); // Assume bucket name 'photos' — change if different
  if (error) {
    console.error('Error:', error);
    return;
  }
  console.log('📁 Storage files listed — download manually from dashboard:');
  data.forEach(file => console.log(file.name));
  require('fs').writeFileSync('storage-list.json', JSON.stringify(data, null, 2));
  console.log('✅ Storage list saved to storage-list.json');
}

// Run all exports
async function main() {
  await exportProfiles();
  await exportUsers();
  await exportStorage();
}
main();