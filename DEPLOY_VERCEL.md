# Deploy to Vercel

## 1. Push your code to GitHub

If you haven’t already:

```bash
git init
git add .
git commit -m "Initial commit"
```

Create a new repo on [github.com](https://github.com/new), then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

## 2. Import the project on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (use “Continue with GitHub”).
2. Click **Add New…** → **Project**.
3. Import your GitHub repo (e.g. `Free lacer` or whatever you named it).
4. Leave **Framework Preset** as **Next.js** and **Root Directory** as `.`.
5. Do **not** deploy yet — add env vars first.

## 3. Add environment variables

In the import flow (or later in **Project → Settings → Environment Variables**), add:

| Name | Value | Notes |
|------|--------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://lopxvvuaoxxhqknajyzc.supabase.co` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` | Your Supabase anon (public) key from Dashboard → Settings → API |
| `OPENROUTER_API_KEY` | `sk-or-v1-...` | For AI proposal generation |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` | Set this **after** first deploy; then redeploy |

- For **Stripe** (if you use it later): add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and set `NEXT_PUBLIC_APP_URL` to your Vercel URL for webhooks.

Use the same values as in your local `.env.local`. Do **not** add the Supabase **service_role** key unless you have a specific server-only need for it.

## 4. Deploy

1. Click **Deploy**.
2. Wait for the build to finish.
3. Open the generated URL (e.g. `https://your-project.vercel.app`).
4. In Vercel: **Settings → Environment Variables**, set `NEXT_PUBLIC_APP_URL` to that URL (e.g. `https://your-project.vercel.app`), then trigger a **Redeploy** from the Deployments tab so the app uses the correct URL.

## 5. Optional: custom domain

In your project on Vercel: **Settings → Domains** → add your domain and follow the DNS instructions.

## 6. Supabase (production)

- In [Supabase Dashboard](https://supabase.com/dashboard) → **Authentication → URL Configuration**, add your Vercel URL to **Site URL** and **Redirect URLs** (e.g. `https://your-project.vercel.app`, `https://your-project.vercel.app/**`).
- Ensure all migrations have been run on your Supabase project (e.g. run the SQL from `supabase/migrations/` in the SQL Editor if you’re not using Supabase CLI in production).

---

**Quick deploy via CLI (alternative)**

```bash
npm i -g vercel
vercel
```

Log in when prompted, then add the same environment variables in the Vercel dashboard for your project.
