# AI Coding Instructions - People Matrimonial

## Architecture Overview

This is a full-stack matrimonial platform built with React/TypeScript (Vite), Supabase backend, and Razorpay payments.

**Multi-role system:**
- `user` - Profile owners seeking matches
- `agent` - Manages multiple profiles, earns commissions on unlocks
- `admin` - Moderate profiles, manage agents
- `owner` - Platform super-admin with full access

**Core data flow:** Users create profiles → Search/filter → Unlock contact info (paid) → Agent commissions tracked in wallet system

## Key Project Conventions

### UI Components (shadcn/ui)
- All UI components live in `src/components/ui/` (accordion, button, card, dialog, etc.)
- Import pattern: `import { Button } from '@/components/ui/button'`
- Uses Radix UI primitives with Tailwind styling
- Built with `class-variance-authority` for variants

### Authentication & Authorization
- Auth context in `src/lib/auth.tsx` provides `useAuth()` hook with `user`, `userRole`, `isOwner`, `isSuspended`
- Role-based route protection: See `OwnerRoute.tsx` for owner console guards
- Supabase auth extends to `users` table with role field
- Users table stores: `role`, `is_suspended`, `kyc_approved`

### Supabase Integration
- Client: `src/integrations/supabase/client.ts`
- Types: `src/integrations/supabase/types.ts` (auto-generated from schema)
- Database enums: `app_role`, `profile_status`, `privacy_level`, `payment_provider`, `payment_status`, etc.
- Edge Functions (Deno): `supabase/functions/` for serverless operations
  - `create-order` - Razorpay payment orchestration
  - `razorpay-webhook` - Payment verification
  - `process-payout` - Agent commission payouts
  - `process-profile-photo` - Image moderation
  - `moderate-message`, `get-or-create-chat` - Chat system

### Database Schema Key Tables
- `users` - Extended auth with role/kyc
- `profiles` - Main profile data with `owner_user_id` + optional `managed_by_agent_id`
- `contact_unlocks` - Payment records with agent commission tracking
- `preferences` - Match criteria (age, religion, caste, location, etc.)
- `wallet_transactions` - Agent earnings ledger
- `payout_requests` - Agent withdrawal requests

### Internationalization (i18n)
- Translation system in `src/lib/i18n.ts` with `Language` type ('en' | 'ta')
- `LanguageContext` provides `useLanguage()` hook
- Translations stored in typed `Translations` interface
- Pattern: Define all UI strings in i18n, not hardcoded

### Privacy Levels
Profiles support three privacy modes (see `privacy_level` enum):
- `public` - Photos visible to all
- `blurred` - Photos blurred until unlock
- `private` - Hidden until unlock

### Payment Flow
1. User clicks "Unlock Contact" on profile
2. Frontend calls `create-order` Edge Function
3. Returns Razorpay order_id
4. Frontend opens Razorpay checkout modal (loaded via script tag in `index.html`)
5. On success, webhook verifies and creates `contact_unlocks` record
6. If profile managed by agent, commission credited to agent wallet

## Developer Workflows

### Development Setup
```bash
cp .env.example .env.local
# Add VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, RAZORPAY_KEY_ID
npm install
npm run dev  # Runs Vite dev server on port 8080
```

### Database Seeding
```bash
export SUPABASE_SERVICE_ROLE_KEY="..."
npm run seed  # Creates 70 users, 200 profiles, test data
# Test credentials: user1@example.com to user60@example.com (Password123!)
```
See `scripts/README.md` for full seeding details.

### Build Commands
- `npm run dev` - Dev server with HMR
- `npm run build` - Production build
- `npm run build:dev` - Dev build (no minification)
- `npm run lint` - ESLint check
- `npm run preview` - Preview production build

### Supabase Edge Functions
Edge functions use Deno and require `SUPABASE_SERVICE_ROLE_KEY` for privileged operations. They handle:
- Payment processing (needs `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)
- Background jobs (photo moderation, payouts)
- Real-time chat operations

## File Structure Patterns

```
src/
├── components/          # Reusable components
│   ├── ui/              # shadcn/ui components (DO NOT EDIT manually)
│   ├── admin/           # Admin dashboard components
│   ├── agent/           # Agent dashboard components
│   ├── owner/           # Owner console components
│   ├── profile/         # Profile-related (dropdowns, forms)
│   ├── search/          # Search filters, results
│   └── chat/            # Chat UI components
├── pages/               # Route components (Dashboard, Search, ProfileView, etc.)
│   ├── admin/           # Admin-only pages
│   ├── agent/           # Agent-only pages
│   ├── owner/           # Owner console pages
│   └── auth/            # SignIn, SignUp
├── lib/                 # Core utilities
│   ├── auth.tsx         # AuthProvider & useAuth hook
│   ├── i18n.ts          # Translation definitions
│   └── LanguageContext.tsx
├── hooks/               # Custom React hooks
└── integrations/
    └── supabase/        # Supabase client & types

supabase/
├── functions/           # Edge Functions (Deno)
└── migrations/          # SQL migrations (timestamped)
```

## Common Patterns

### Forms
- Use `react-hook-form` with `zod` for validation (see `@hookform/resolvers`)
- Import form components from `src/components/ui/form.tsx`
- Pattern: `useForm()` → `Form` component → `FormField` with controller

### Data Fetching
- Use `@tanstack/react-query` (`QueryClient` in `App.tsx`)
- Direct Supabase queries: `supabase.from('table').select()`
- No dedicated API layer - Supabase handles RLS policies

### Routing
- React Router v6 (`react-router-dom`)
- Protected routes wrapped in role checks (e.g., `OwnerRoute`)
- Nested routes for admin/agent dashboards

### State Management
- React Context for auth (`AuthProvider`) and language (`LanguageProvider`)
- React Query for server state
- Local state with `useState` for UI

## Tamil Nadu Defaults
Project is optimized for Tamil Nadu market with smart defaults for Indian locations, castes, and languages. Location import script available in `scripts/import-locations.ts`.

## Testing Notes
- Edge functions have test mode - returns mock data when no auth provided
- Seed script populates realistic test data with agent-managed profiles
- Payment provider supports `'dummy'` mode for testing without Razorpay
