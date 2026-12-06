# Resolute

A New Year resolution companion: turn a big hope into a tiny daily action and watch
your constellation grow. **Next.js (App Router) + Supabase (auth + Postgres).**

- Spec: [`docs/PRD.md`](docs/PRD.md) · Design: [`docs/DESIGN.md`](docs/DESIGN.md)
- Original single-file prototype: [`prototype/index.html`](prototype/index.html)

---

## Features

- **Login** — email + password (and optional Google OAuth) via Supabase Auth.
- **Free / Pro tiers** — gating logic only, **no payment processor** (by design).
  Upgrade from Settings flips your plan flag so you can try Pro features.
  - Free: 3 resolutions, 7/30-day progress views, Night theme.
  - Pro: 5 resolutions, full-year/all-time views, Day theme, data export, share card.
- **Core loop** — create a resolution → check in → the constellation grows → streaks
  with a forgiving "grace day" rule.
- **Progress dashboard** — streaks, completion %, year heatmap, weekly rhythm, milestones.
- **Reflect** — a letter to your future self, sealed until Dec 31, plus a year recap.
- Mobile-first, keyboard accessible, `prefers-reduced-motion` respected, icons from
  the open-source [Lucide](https://lucide.dev) set (no emojis, no hotlinked images).

---

## ⚙️ Manual steps you must do (nothing here can be automated for you)

Everything below needs accounts/keys only you can create.

### 1. Create a free Supabase project
1. Go to <https://supabase.com> → **New project** (free tier is fine). Pick a region and a database password.
2. Wait ~2 minutes for it to provision.

### 2. Create the database schema
1. In the Supabase dashboard: **SQL Editor → New query**.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates the tables, row-level-security policies, and a trigger that makes a
   `profiles` row on signup.

### 3. Add your environment variables
1. In Supabase: **Project Settings → API**. Copy the **Project URL** and the **anon public** key.
2. In this repo: `cp .env.local.example .env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

### 4. (Recommended for local dev) Turn off email confirmation
By default Supabase emails a confirmation link on signup. For fast local testing:
**Authentication → Sign In / Providers → Email → turn OFF "Confirm email"**, then save.
With it off, signup logs you straight in. (Leave it on for production.)

### 5. (Optional) Google sign-in
1. Supabase: **Authentication → Providers → Google** → enable, and paste a Google OAuth
   client ID/secret (from Google Cloud Console → Credentials → OAuth client).
2. In Google Cloud, set the authorized redirect URI to the value Supabase shows
   (`https://YOUR-ref.supabase.co/auth/v1/callback`).
3. Supabase: **Authentication → URL Configuration** → add `http://localhost:3000/auth/callback`
   (and your production URL later) to **Redirect URLs**.
   The email/password flow works without any of this.

### 6. Install and run
```bash
npm install
npm run dev
```
Open <http://localhost:3000>. Sign up, and you're in.

---

## Deploying to Vercel (when you're ready)

1. Push this repo to GitHub.
2. <https://vercel.com> → **New Project** → import the repo (framework auto-detects as Next.js).
3. Add the same three env vars in **Project → Settings → Environment Variables**, but set
   `NEXT_PUBLIC_SITE_URL` to your Vercel URL (e.g. `https://resolute.vercel.app`).
4. In Supabase **Authentication → URL Configuration**, add
   `https://your-app.vercel.app/auth/callback` to the Redirect URLs.
5. Deploy.

---

## Project layout

```
src/
  app/
    layout.tsx            root layout (fonts, theme)
    page.tsx              redirects to /app or /login
    login/page.tsx        auth UI (email/password + Google)
    app/page.tsx          auth-guarded; loads profile, renders the app
    auth/callback/route.ts  OAuth / email-confirm code exchange
    auth/signout/route.ts
    globals.css           the star-chart design system
  components/
    ResoluteApp.tsx       main client app: tabs, wizard, settings, CRUD
    Constellation.tsx     the Journey visual (SVG)
  lib/
    supabase/{client,server,middleware}.ts
    stats.ts              streak / completion / date logic (pure)
    tiers.ts              Free vs Pro limits
    catalog.tsx           categories + Lucide icons
    types.ts
middleware.ts             refreshes session, guards /app
supabase/schema.sql       run this in Supabase
```

## A note on scope

The subscription is **tier logic only** — real billing (Stripe) is intentionally not
wired up. Reminders (PRD FR-7) and the shareable recap *image* (FR-10) are stubs.
See `docs/PRD.md` for the full spec and what's deferred.
