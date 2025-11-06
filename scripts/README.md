# Database Seed Script

This script populates the database with 200 diverse matrimonial profiles across major Indian cities.

## What it creates:

- **70 Users**: 60 regular users + 10 agent users
- **200 Profiles**: Diverse profiles with varied demographics
  - Mix of user-owned (70%) and agent-managed (30%)
  - Major cities: Mumbai, Delhi, Bangalore, Chennai, etc.
  - Religions: Hindu, Muslim, Christian, Sikh, Buddhist, Jain
  - Various castes, languages, professions, and income ranges
  - Privacy settings: 70% public, 20% blurred, 10% private
- **~300 Contact Unlocks**: Historical transaction data
  - Includes agent commissions for managed profiles
- **500 Profile Views**: For analytics dashboards

## Prerequisites:

You need the Supabase service role key. Get it from your Supabase dashboard:
1. Go to Settings → API
2. Copy the `service_role` secret key
3. Set it as an environment variable

## How to run:

```bash
# Set the service role key
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"

# Run the seed script
npm run seed
# or
npx tsx scripts/seed-database.ts
```

## Test Credentials:

After seeding, you can log in with:

- **Regular users**: `user1@example.com` to `user60@example.com`
- **Agents**: `agent1@example.com` to `agent10@example.com`
- **Password (all)**: `Password123!`

## Note:

This script uses the Supabase service role key to create users directly. In production, users would sign up through the normal authentication flow.

## Clean up:

To clear the seed data, you can run:

```sql
TRUNCATE public.profiles CASCADE;
TRUNCATE public.contact_unlocks CASCADE;
TRUNCATE public.payments_meta CASCADE;
TRUNCATE public.profile_views CASCADE;
```

Then delete the test users from the Supabase Auth dashboard if needed.
