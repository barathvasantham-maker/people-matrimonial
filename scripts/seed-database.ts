/**
 * Seed script for creating 200 diverse matrimonial profiles
 * Run with: npx tsx scripts/seed-database.ts
 * 
 * This creates:
 * - 60 regular users + 10 agent users
 * - 200 diverse profiles across major Indian cities
 * - 300 contact unlock records for populated dashboards
 * - 500 profile views for analytics
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Missing environment variables. Make sure VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Surat', 'Kochi', 'Chandigarh', 'Indore', 'Coimbatore'];
const states = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'West Bengal', 'Telangana', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'Gujarat', 'Kerala', 'Punjab', 'Madhya Pradesh', 'Tamil Nadu'];
const religions = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain'];
const hinduCastes = ['Brahmin', 'Kshatriya', 'Vaishya', 'Rajput', 'Reddy', 'Nair', 'Gowda', 'Maratha', 'Jat', 'Patel', 'Yadav', 'Scheduled Caste', 'Scheduled Tribe'];
const muslimCastes = ['Sunni', 'Shia', 'Ansari', 'Sheikh', 'Syed'];
const christianCastes = ['Catholic', 'Protestant', 'Syrian Christian', 'CSI', 'Pentecostal'];
const sikhCastes = ['Jat Sikh', 'Ramgarhia', 'Khatri', 'Arora'];
const languages = ['Hindi', 'English', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Odia', 'Urdu'];
const professions = ['Software Engineer', 'Doctor', 'Teacher', 'Business Owner', 'Chartered Accountant', 'Civil Engineer', 'Lawyer', 'Banker', 'Government Employee', 'Marketing Manager', 'HR Manager', 'Architect', 'Designer', 'Consultant', 'Sales Manager', 'Data Analyst', 'Product Manager', 'Entrepreneur', 'Professor', 'Pharmacist'];
const incomeRanges = ['3-5 Lakhs', '5-7 Lakhs', '7-10 Lakhs', '10-15 Lakhs', '15-20 Lakhs', '20-30 Lakhs', '30-50 Lakhs', '50+ Lakhs'];
const educationLevels = ['B.Tech', 'M.Tech', 'MBBS', 'B.Com', 'M.Com', 'MBA', 'BBA', 'BA', 'MA', 'B.Sc', 'M.Sc', 'BCA', 'MCA', 'LLB', 'B.Pharm', 'PhD', 'Diploma'];

function getCasteForReligion(religion: string, index: number): string | null {
  switch (religion) {
    case 'Hindu': return hinduCastes[index % hinduCastes.length];
    case 'Muslim': return muslimCastes[index % muslimCastes.length];
    case 'Christian': return christianCastes[index % christianCastes.length];
    case 'Sikh': return sikhCastes[index % sikhCastes.length];
    default: return null;
  }
}

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Step 1: Create users
  console.log('📝 Creating 60 regular users and 10 agents...');
  const regularUserIds: string[] = [];
  const agentUserIds: string[] = [];

  // Create regular users
  for (let i = 1; i <= 60; i++) {
    const email = `user${i}@example.com`;
    const password = 'Password123!';
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role: 'user' }
    });

    if (error) {
      console.error(`Error creating user ${i}:`, error.message);
      continue;
    }

    if (data.user) {
      regularUserIds.push(data.user.id);
      
      // Update user role and phone
      await supabase
        .from('users')
        .update({
          role: 'user',
          phone: `+919${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
          country: 'IN'
        })
        .eq('id', data.user.id);
    }

    if (i % 10 === 0) console.log(`  Created ${i}/60 users`);
  }

  // Create agent users
  for (let i = 1; i <= 10; i++) {
    const email = `agent${i}@example.com`;
    const password = 'Password123!';
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role: 'agent' }
    });

    if (error) {
      console.error(`Error creating agent ${i}:`, error.message);
      continue;
    }

    if (data.user) {
      agentUserIds.push(data.user.id);
      
      // Update user role and create wallet
      await supabase
        .from('users')
        .update({
          role: 'agent',
          phone: `+919${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
          country: 'IN'
        })
        .eq('id', data.user.id);

      // Create wallet
      await supabase
        .from('wallets')
        .insert({
          owner_id: data.user.id,
          owner_type: 'agent',
          currency: 'INR',
          balance_minor_units: Math.floor(Math.random() * 50000)
        });
    }
  }

  console.log(`✅ Created ${regularUserIds.length} users and ${agentUserIds.length} agents\n`);

  // Step 2: Create 200 diverse profiles
  console.log('👥 Creating 200 diverse profiles...');
  const profileIds: string[] = [];

  for (let i = 0; i < 200; i++) {
    const cityIdx = i % cities.length;
    const religion = religions[i % religions.length];
    const caste = getCasteForReligion(religion, i);
    const gender = i % 2 === 0 ? 'male' : 'female';
    
    // 70% user-owned, 30% agent-managed
    const isAgentManaged = Math.random() < 0.3;
    const ownerUserId = regularUserIds[i % regularUserIds.length];
    const managedByAgentId = isAgentManaged ? agentUserIds[i % agentUserIds.length] : null;
    
    // Privacy: 70% public, 20% blurred, 10% private
    let privacy: 'public' | 'blurred' | 'private' = 'public';
    const privacyRand = Math.random();
    if (privacyRand < 0.1) privacy = 'private';
    else if (privacyRand < 0.3) privacy = 'blurred';

    const maritalStatus = i % 10 === 0 ? 'divorced' : i % 20 === 0 ? 'widowed' : 'never_married';
    const age = 22 + (i % 15);
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - age);

    const { data, error } = await supabase
      .from('profiles')
      .insert({
        owner_user_id: ownerUserId,
        managed_by_agent_id: managedByAgentId,
        status: 'active',
        gender,
        date_of_birth: dob.toISOString().split('T')[0],
        height_cm: 150 + (i % 40),
        marital_status: maritalStatus,
        privacy,
        religion,
        caste,
        mother_tongue: languages[i % languages.length],
        languages: [languages[i % languages.length], languages[(i + 1) % languages.length]],
        education: educationLevels[i % educationLevels.length],
        profession: professions[i % professions.length],
        income_range: incomeRanges[i % incomeRanges.length],
        country: 'IN',
        state: states[cityIdx],
        city: cities[cityIdx],
        about: 'Looking for a life partner who shares similar values and interests. Family-oriented and career-focused individual seeking meaningful connection.',
        contact_phone: `+919${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
        contact_email: `user${i}_contact@example.com`,
        contact_whatsapp: `+919${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`
      })
      .select('id')
      .single();

    if (error) {
      console.error(`Error creating profile ${i}:`, error.message);
      continue;
    }

    if (data) {
      profileIds.push(data.id);
    }

    if ((i + 1) % 50 === 0) console.log(`  Created ${i + 1}/200 profiles`);
  }

  console.log(`✅ Created ${profileIds.length} profiles\n`);

  // Step 3: Create 300 contact unlocks
  console.log('🔓 Creating 300 contact unlocks...');
  let unlockCount = 0;

  for (let i = 0; i < 300; i++) {
    const buyerUserId = regularUserIds[i % regularUserIds.length];
    const profileId = profileIds[i % profileIds.length];
    const price = 9900; // ₹99 in minor units

    // Skip if buyer owns the profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('owner_user_id, managed_by_agent_id')
      .eq('id', profileId)
      .single();

    if (profile?.owner_user_id === buyerUserId) continue;

    const orderId = `order_seed_${i}_${Math.floor(Math.random() * 1000000)}`;
    const paymentId = `pay_seed_${i}_${Math.floor(Math.random() * 1000000)}`;
    const daysAgo = Math.floor(Math.random() * 90);
    const unlockedAt = new Date();
    unlockedAt.setDate(unlockedAt.getDate() - daysAgo);

    // Create payment metadata
    await supabase.from('payments_meta').insert({
      order_id: orderId,
      buyer_user_id: buyerUserId,
      profile_id: profileId,
      amount_minor_units: price,
      currency: 'INR'
    });

    // Create unlock
    const { error } = await supabase.from('contact_unlocks').insert({
      buyer_user_id: buyerUserId,
      profile_id: profileId,
      provider: 'razorpay',
      payment_order_id: orderId,
      payment_receipt_id: paymentId,
      price_minor_units: price,
      currency: 'INR',
      status: 'success',
      unlocked_at: unlockedAt.toISOString(),
      created_at: unlockedAt.toISOString()
    });

    if (!error) {
      unlockCount++;

      // Credit agent commission if managed
      if (profile?.managed_by_agent_id) {
        const commissionAmount = Math.floor(price * 0.3);
        
        const { data: wallet } = await supabase
          .from('wallets')
          .select('id')
          .eq('owner_id', profile.managed_by_agent_id)
          .single();

        if (wallet) {
          await supabase.from('wallet_txns').insert({
            wallet_id: wallet.id,
            direction: 'credit',
            amount_minor_units: commissionAmount,
            source: 'contact_unlock',
            reference_id: profileId,
            note: 'Commission from contact unlock',
            created_at: unlockedAt.toISOString()
          });

          await supabase.rpc('increment_wallet_balance', {
            wallet_id: wallet.id,
            amount: commissionAmount
          }).catch(() => {
            // Fallback to direct update
            supabase
              .from('wallets')
              .update({ balance_minor_units: supabase.raw(`balance_minor_units + ${commissionAmount}`) })
              .eq('id', wallet.id);
          });
        }
      }
    }

    if ((i + 1) % 50 === 0) console.log(`  Created ${unlockCount} unlocks`);
  }

  console.log(`✅ Created ${unlockCount} contact unlocks\n`);

  // Step 4: Create 500 profile views
  console.log('👁️  Creating 500 profile views...');
  let viewCount = 0;

  for (let i = 0; i < 500; i++) {
    const viewerUserId = regularUserIds[i % regularUserIds.length];
    const profileId = profileIds[i % profileIds.length];
    const daysAgo = Math.floor(Math.random() * 60);
    const viewedAt = new Date();
    viewedAt.setDate(viewedAt.getDate() - daysAgo);

    const { error } = await supabase.from('profile_views').insert({
      viewer_user_id: viewerUserId,
      profile_id: profileId,
      viewed_at: viewedAt.toISOString()
    });

    if (!error) viewCount++;
    
    if ((i + 1) % 100 === 0) console.log(`  Created ${viewCount} views`);
  }

  console.log(`✅ Created ${viewCount} profile views\n`);
  console.log('🎉 Database seeding completed successfully!');
  console.log('\nTest Credentials:');
  console.log('  Regular users: user1@example.com to user60@example.com');
  console.log('  Agents: agent1@example.com to agent10@example.com');
  console.log('  Password (all): Password123!');
}

main().catch(console.error);
