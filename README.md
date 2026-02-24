# AffMandu

Affiliate programs directory frontend built with React + Vite and Supabase.

## Stack

- React 19
- React Router 7
- Supabase (Postgres + Auth + RLS)
- Vite

## Project Structure

- `src/context/DirectoryContext.jsx`: Reads directory data from Supabase.
- `src/context/AuthContext.jsx`: Supabase Auth session + admin check.
- `src/lib/supabaseClient.js`: Supabase client.
- `src/pages/admin/AdminLoginPage.jsx`: Admin auth screen.
- `src/pages/admin/AdminDashboardPage.jsx`: CRUD UI for categories, networks, brands, programs.
- `src/pages/NetworkPage.jsx`: Dedicated network detail page with listed programs.
- `supabase/schema.sql`: Tables + RLS policies + admin access rules.
- `supabase/seed.sql`: Starter dataset.
- `supabase/update_v2.sql`: Incremental SQL for existing DBs (new columns + policies).
- `supabase/update_v3.sql`: Incremental SQL for SEO columns and backfill.
- `scripts/generate-seo-files.mjs`: Build-time `sitemap.xml` + `robots.txt` generation.

## Supabase Setup

1. Create a new Supabase project.
2. Open SQL Editor and run:
   1. `supabase/schema.sql`
   2. `supabase/seed.sql`
3. Create an auth user in Supabase Authentication.
4. Add that user to `public.admin_users`:

```sql
insert into public.admin_users (user_id, email)
values ('YOUR_AUTH_USER_UUID', 'you@example.com')
on conflict (user_id) do update set email = excluded.email;
```

If your DB is already running an older schema, run this incremental patch instead:

1. `supabase/update_v2.sql`
2. `supabase/update_v3.sql`
3. `supabase/seed.sql`

If your DB already has `update_v2.sql` applied, only run:

1. `supabase/update_v3.sql`
2. `supabase/seed.sql`

## Environment Variables

```bash
cp .env.example .env
```

Set values in `.env`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_SITE_URL` (for canonical URLs + sitemap)
- `VITE_BRANDFETCH_CLIENT_ID`

## Run

```bash
npm install
npm run dev
```

## Verify

```bash
npm run lint
npm run build
```

## Routes

- `/` Home
- `/categories`
- `/category/:slug`
- `/networks`
- `/network/:slug`
- `/programs`
- `/program/:slug`
- `/search`
- `/about`
- `/contact`
- `/privacy-policy`
- `/terms-and-conditions`
- `/brands` (single-program brands open the program directly)
- `/brand/:slug`
- `/admin/login`
- `/admin` (protected)
