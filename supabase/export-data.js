// export-data.js
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://gahmslutglnivevjlwtr.supabase.co';

const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhaG1zbHV0Z2xuaXZldmpsd3RyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzNjE2NDUsImV4cCI6MjA4MDkzNzY0NX0._w24f0tRT-dc2mLzOqvXEFvSHBX1mD8TJ4tdBpT7NjI';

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