-- AffMandu v6: community forms (program suggestions + newsletter signups)

create table if not exists public.program_suggestions (
  id uuid primary key default gen_random_uuid(),
  program_name text not null,
  brand_name text,
  program_url text,
  network_name text,
  category_name text,
  contact_email text,
  notes text,
  source_path text,
  review_status text not null default 'new' check (review_status in ('new', 'reviewing', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  frequency text not null check (frequency in ('weekly', 'monthly')),
  source_path text,
  signup_status text not null default 'active' check (signup_status in ('active', 'unsubscribed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_program_suggestions_created_at
  on public.program_suggestions(created_at desc);

create index if not exists idx_program_suggestions_review_status
  on public.program_suggestions(review_status);

create index if not exists idx_newsletter_signups_created_at
  on public.newsletter_signups(created_at desc);

create index if not exists idx_newsletter_signups_signup_status
  on public.newsletter_signups(signup_status);

alter table public.program_suggestions enable row level security;
alter table public.newsletter_signups enable row level security;

drop policy if exists "public_insert_program_suggestions" on public.program_suggestions;
create policy "public_insert_program_suggestions"
on public.program_suggestions
for insert
to anon, authenticated
with check (true);

drop policy if exists "admin_read_program_suggestions" on public.program_suggestions;
create policy "admin_read_program_suggestions"
on public.program_suggestions
for select
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "public_insert_newsletter_signups" on public.newsletter_signups;
create policy "public_insert_newsletter_signups"
on public.newsletter_signups
for insert
to anon, authenticated
with check (true);

drop policy if exists "admin_read_newsletter_signups" on public.newsletter_signups;
create policy "admin_read_newsletter_signups"
on public.newsletter_signups
for select
to authenticated
using (public.is_admin_user(auth.uid()));
