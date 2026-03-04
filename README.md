# FreelanceProposalAI

SaaS web app for generating high-converting freelance proposals with AI.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **TailwindCSS**
- **Supabase** (Auth + Database)
- **Stripe** (Subscriptions)
- **OpenRouter** (AI – OpenAI-compatible API)

## Features

- Email/password auth (Supabase)
- Protected dashboard with sidebar (New Proposal, Saved Proposals, Client Profiles, Settings)
- AI proposal generator form (client name, company, project type, budget, timeline, details, tone)
- OpenRouter integration for AI-generated proposals (markdown output)
- Proposal preview with Copy, Download PDF, Save, Regenerate
- Usage limits by plan (Free: 5/mo, Pro: 100/mo, Premium: unlimited)
- Stripe subscription checkout (Pro $19/mo, Premium $39/mo)
- Saved proposals and client profiles (Pro+)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in:

- **Supabase**: Create a project at [supabase.com](https://supabase.com). Get `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- **OpenRouter**: Set `OPENROUTER_API_KEY` (or use the one in `.env.local` for development).
- **Stripe** (optional): `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_PREMIUM` for subscriptions.

### 3. Database

In Supabase SQL Editor, run the migration:

```bash
# Copy contents of supabase/migrations/001_initial_schema.sql and run in Supabase SQL Editor
```

Or link the project and run:

```bash
npx supabase db push
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up, then use the dashboard to create proposals.

### 5. Stripe (optional)

1. Create products in Stripe: Pro ($19/mo) and Premium ($39/mo).
2. Add the recurring price IDs to `STRIPE_PRICE_PRO` and `STRIPE_PRICE_PREMIUM`.
3. Webhook: add endpoint `https://your-domain.com/api/stripe/webhook`, events `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Use the signing secret in `STRIPE_WEBHOOK_SECRET`.

## Project structure

- `src/app` – App Router pages and API routes
- `src/app/dashboard` – Protected dashboard (layout, New Proposal, Saved Proposals, Clients, Settings)
- `src/app/actions` – Server actions (generate proposal, save proposal)
- `src/components/dashboard` – Dashboard UI (sidebar, form, preview, usage badge)
- `src/lib` – Supabase client/server, usage helpers, types
- `supabase/migrations` – SQL schema (profiles, proposals, client_profiles, usage, RLS)

## License

MIT
