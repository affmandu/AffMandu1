-- AffMandu schema
create extension if not exists pgcrypto;

create table if not exists public.categories (
  slug text primary key,
  name text not null,
  description text not null,
  accent text not null,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now()
);

create table if not exists public.networks (
  slug text primary key,
  name text not null,
  website text not null,
  description text not null,
  payout_window text not null,
  avg_approval text not null,
  support_level text not null,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now()
);

create table if not exists public.brands (
  slug text primary key,
  name text not null,
  short_code text not null,
  location text not null,
  domain text unique,
  network_slug text references public.networks(slug) on update cascade on delete set null,
  summary text not null,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now()
);

create table if not exists public.programs (
  slug text primary key,
  name text not null,
  brand_slug text not null references public.brands(slug) on update cascade on delete cascade,
  category_slug text not null references public.categories(slug) on update cascade on delete cascade,
  status text not null default 'published' check (status in ('draft', 'published')),
  type text not null check (type in ('network', 'inhouse')),
  network_slug text references public.networks(slug) on update cascade on delete set null,
  commission text not null,
  payout_model text not null,
  cookie_days integer not null check (cookie_days > 0),
  approval_time text not null,
  epc text not null,
  affiliate_link text,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now()
);

create table if not exists public.featured_programs (
  program_slug text primary key references public.programs(slug) on update cascade on delete cascade,
  sort_order integer not null unique check (sort_order > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.affiliate_click_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('program_apply')),
  program_slug text not null references public.programs(slug) on update cascade on delete cascade,
  brand_slug text references public.brands(slug) on update cascade on delete set null,
  network_slug text references public.networks(slug) on update cascade on delete set null,
  destination_url text not null check (char_length(destination_url) <= 2048),
  source_path text check (source_path is null or char_length(source_path) <= 512),
  placement text not null default 'program_page_cta' check (char_length(placement) <= 120),
  referrer text check (referrer is null or char_length(referrer) <= 2048),
  user_agent text check (user_agent is null or char_length(user_agent) <= 1024),
  created_at timestamptz not null default now()
);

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

create or replace function public.is_admin_user(candidate uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = candidate
  );
$$;

revoke execute on function public.is_admin_user(uuid) from anon;
grant execute on function public.is_admin_user(uuid) to authenticated, service_role;

-- Input validation constraints for admin-managed content and link safety.
alter table public.categories
  drop constraint if exists categories_slug_format,
  drop constraint if exists categories_slug_length,
  drop constraint if exists categories_name_length,
  drop constraint if exists categories_description_length,
  drop constraint if exists categories_accent_length,
  drop constraint if exists categories_accent_format,
  drop constraint if exists categories_seo_title_length,
  drop constraint if exists categories_seo_description_length;

alter table public.categories
  add constraint categories_slug_format
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  add constraint categories_slug_length
    check (char_length(slug) <= 100),
  add constraint categories_name_length
    check (char_length(name) <= 120),
  add constraint categories_description_length
    check (char_length(description) <= 800),
  add constraint categories_accent_length
    check (char_length(accent) <= 20),
  add constraint categories_accent_format
    check (accent ~* '^#([0-9a-f]{3}|[0-9a-f]{6})$'),
  add constraint categories_seo_title_length
    check (seo_title is null or char_length(seo_title) <= 160),
  add constraint categories_seo_description_length
    check (seo_description is null or char_length(seo_description) <= 320);

alter table public.networks
  drop constraint if exists networks_slug_format,
  drop constraint if exists networks_slug_length,
  drop constraint if exists networks_name_length,
  drop constraint if exists networks_website_length,
  drop constraint if exists networks_website_http,
  drop constraint if exists networks_description_length,
  drop constraint if exists networks_payout_window_length,
  drop constraint if exists networks_avg_approval_length,
  drop constraint if exists networks_support_level_length,
  drop constraint if exists networks_seo_title_length,
  drop constraint if exists networks_seo_description_length;

alter table public.networks
  add constraint networks_slug_format
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  add constraint networks_slug_length
    check (char_length(slug) <= 100),
  add constraint networks_name_length
    check (char_length(name) <= 120),
  add constraint networks_website_length
    check (char_length(website) <= 2048),
  add constraint networks_website_http
    check (website ~* '^https?://'),
  add constraint networks_description_length
    check (char_length(description) <= 1000),
  add constraint networks_payout_window_length
    check (char_length(payout_window) <= 120),
  add constraint networks_avg_approval_length
    check (char_length(avg_approval) <= 120),
  add constraint networks_support_level_length
    check (char_length(support_level) <= 160),
  add constraint networks_seo_title_length
    check (seo_title is null or char_length(seo_title) <= 160),
  add constraint networks_seo_description_length
    check (seo_description is null or char_length(seo_description) <= 320);

alter table public.brands
  drop constraint if exists brands_slug_format,
  drop constraint if exists brands_slug_length,
  drop constraint if exists brands_name_length,
  drop constraint if exists brands_short_code_length,
  drop constraint if exists brands_location_length,
  drop constraint if exists brands_domain_length,
  drop constraint if exists brands_domain_format,
  drop constraint if exists brands_summary_length,
  drop constraint if exists brands_seo_title_length,
  drop constraint if exists brands_seo_description_length;

alter table public.brands
  add constraint brands_slug_format
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  add constraint brands_slug_length
    check (char_length(slug) <= 100),
  add constraint brands_name_length
    check (char_length(name) <= 120),
  add constraint brands_short_code_length
    check (char_length(short_code) <= 20),
  add constraint brands_location_length
    check (char_length(location) <= 120),
  add constraint brands_domain_length
    check (domain is null or char_length(domain) <= 255),
  add constraint brands_domain_format
    check (
      domain is null
      or domain ~* '^(?!-)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'
    ),
  add constraint brands_summary_length
    check (char_length(summary) <= 1000),
  add constraint brands_seo_title_length
    check (seo_title is null or char_length(seo_title) <= 160),
  add constraint brands_seo_description_length
    check (seo_description is null or char_length(seo_description) <= 320);

alter table public.programs
  drop constraint if exists programs_slug_format,
  drop constraint if exists programs_slug_length,
  drop constraint if exists programs_name_length,
  drop constraint if exists programs_commission_length,
  drop constraint if exists programs_payout_model_length,
  drop constraint if exists programs_approval_time_length,
  drop constraint if exists programs_epc_length,
  drop constraint if exists programs_affiliate_link_length,
  drop constraint if exists programs_affiliate_link_http,
  drop constraint if exists programs_cookie_days_max,
  drop constraint if exists programs_seo_title_length,
  drop constraint if exists programs_seo_description_length;

alter table public.programs
  add constraint programs_slug_format
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  add constraint programs_slug_length
    check (char_length(slug) <= 100),
  add constraint programs_name_length
    check (char_length(name) <= 180),
  add constraint programs_commission_length
    check (char_length(commission) <= 240),
  add constraint programs_payout_model_length
    check (char_length(payout_model) <= 120),
  add constraint programs_approval_time_length
    check (char_length(approval_time) <= 120),
  add constraint programs_epc_length
    check (char_length(epc) <= 60),
  add constraint programs_affiliate_link_length
    check (affiliate_link is null or char_length(affiliate_link) <= 2048),
  add constraint programs_affiliate_link_http
    check (affiliate_link is null or affiliate_link ~* '^https?://'),
  add constraint programs_cookie_days_max
    check (cookie_days <= 3650),
  add constraint programs_seo_title_length
    check (seo_title is null or char_length(seo_title) <= 160),
  add constraint programs_seo_description_length
    check (seo_description is null or char_length(seo_description) <= 320);

create index if not exists idx_brands_network_slug on public.brands(network_slug);
create index if not exists idx_brands_domain on public.brands(domain);
create index if not exists idx_programs_brand_slug on public.programs(brand_slug);
create index if not exists idx_programs_category_slug on public.programs(category_slug);
create index if not exists idx_programs_network_slug on public.programs(network_slug);
create index if not exists idx_programs_type on public.programs(type);
create index if not exists idx_programs_status on public.programs(status);
create index if not exists idx_featured_programs_sort_order on public.featured_programs(sort_order);
create index if not exists idx_admin_users_email on public.admin_users(email);
create index if not exists idx_affiliate_click_events_program_slug on public.affiliate_click_events(program_slug);
create index if not exists idx_affiliate_click_events_created_at on public.affiliate_click_events(created_at desc);
create index if not exists idx_affiliate_click_events_event_type on public.affiliate_click_events(event_type);
create index if not exists idx_program_suggestions_created_at on public.program_suggestions(created_at desc);
create index if not exists idx_program_suggestions_review_status on public.program_suggestions(review_status);
create index if not exists idx_newsletter_signups_created_at on public.newsletter_signups(created_at desc);
create index if not exists idx_newsletter_signups_signup_status on public.newsletter_signups(signup_status);

alter table public.categories enable row level security;
alter table public.networks enable row level security;
alter table public.brands enable row level security;
alter table public.programs enable row level security;
alter table public.featured_programs enable row level security;
alter table public.admin_users enable row level security;
alter table public.affiliate_click_events enable row level security;
alter table public.program_suggestions enable row level security;
alter table public.newsletter_signups enable row level security;

drop policy if exists "public_read_categories" on public.categories;
create policy "public_read_categories" on public.categories for select using (true);

drop policy if exists "public_read_networks" on public.networks;
create policy "public_read_networks" on public.networks for select using (true);

drop policy if exists "public_read_brands" on public.brands;
create policy "public_read_brands" on public.brands for select using (true);

drop policy if exists "public_read_programs" on public.programs;
create policy "public_read_programs" on public.programs for select using (true);

drop policy if exists "public_read_featured_programs" on public.featured_programs;
create policy "public_read_featured_programs" on public.featured_programs for select using (true);

drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self" on public.admin_users for select using (auth.uid() = user_id);

drop policy if exists "service_role_write_admin_users_insert" on public.admin_users;
create policy "service_role_write_admin_users_insert"
on public.admin_users
for insert
to service_role
with check (true);

drop policy if exists "service_role_write_admin_users_update" on public.admin_users;
create policy "service_role_write_admin_users_update"
on public.admin_users
for update
to service_role
using (true)
with check (true);

drop policy if exists "service_role_write_admin_users_delete" on public.admin_users;
create policy "service_role_write_admin_users_delete"
on public.admin_users
for delete
to service_role
using (true);

drop policy if exists "admin_write_categories_insert" on public.categories;
create policy "admin_write_categories_insert"
on public.categories
for insert
to authenticated
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_categories_update" on public.categories;
create policy "admin_write_categories_update"
on public.categories
for update
to authenticated
using (public.is_admin_user(auth.uid()))
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_categories_delete" on public.categories;
create policy "admin_write_categories_delete"
on public.categories
for delete
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_networks_insert" on public.networks;
create policy "admin_write_networks_insert"
on public.networks
for insert
to authenticated
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_networks_update" on public.networks;
create policy "admin_write_networks_update"
on public.networks
for update
to authenticated
using (public.is_admin_user(auth.uid()))
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_networks_delete" on public.networks;
create policy "admin_write_networks_delete"
on public.networks
for delete
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_brands_insert" on public.brands;
create policy "admin_write_brands_insert"
on public.brands
for insert
to authenticated
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_brands_update" on public.brands;
create policy "admin_write_brands_update"
on public.brands
for update
to authenticated
using (public.is_admin_user(auth.uid()))
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_brands_delete" on public.brands;
create policy "admin_write_brands_delete"
on public.brands
for delete
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_programs_insert" on public.programs;
create policy "admin_write_programs_insert"
on public.programs
for insert
to authenticated
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_programs_update" on public.programs;
create policy "admin_write_programs_update"
on public.programs
for update
to authenticated
using (public.is_admin_user(auth.uid()))
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_programs_delete" on public.programs;
create policy "admin_write_programs_delete"
on public.programs
for delete
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_featured_programs_insert" on public.featured_programs;
create policy "admin_write_featured_programs_insert"
on public.featured_programs
for insert
to authenticated
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_featured_programs_update" on public.featured_programs;
create policy "admin_write_featured_programs_update"
on public.featured_programs
for update
to authenticated
using (public.is_admin_user(auth.uid()))
with check (public.is_admin_user(auth.uid()));

drop policy if exists "admin_write_featured_programs_delete" on public.featured_programs;
create policy "admin_write_featured_programs_delete"
on public.featured_programs
for delete
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "public_insert_affiliate_click_events" on public.affiliate_click_events;
create policy "public_insert_affiliate_click_events"
on public.affiliate_click_events
for insert
to anon, authenticated
with check (
  event_type = 'program_apply'
  and char_length(destination_url) between 1 and 2048
  and (source_path is null or char_length(source_path) <= 512)
  and char_length(placement) between 1 and 120
  and (referrer is null or char_length(referrer) <= 2048)
  and (user_agent is null or char_length(user_agent) <= 1024)
);

drop policy if exists "admin_read_affiliate_click_events" on public.affiliate_click_events;
create policy "admin_read_affiliate_click_events"
on public.affiliate_click_events
for select
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "public_insert_program_suggestions" on public.program_suggestions;
-- No public insert policy here. Public submissions should go through a verified
-- server endpoint (Edge Function) that performs reCAPTCHA checks before insert.

drop policy if exists "admin_read_program_suggestions" on public.program_suggestions;
create policy "admin_read_program_suggestions"
on public.program_suggestions
for select
to authenticated
using (public.is_admin_user(auth.uid()));

drop policy if exists "admin_update_program_suggestions" on public.program_suggestions;
create policy "admin_update_program_suggestions"
on public.program_suggestions
for update
to authenticated
using (public.is_admin_user(auth.uid()))
with check (public.is_admin_user(auth.uid()));

drop policy if exists "public_insert_newsletter_signups" on public.newsletter_signups;
-- No public insert policy here. Public newsletter signups should go through a
-- verified server endpoint (Edge Function) that performs reCAPTCHA checks.

drop policy if exists "admin_read_newsletter_signups" on public.newsletter_signups;
create policy "admin_read_newsletter_signups"
on public.newsletter_signups
for select
to authenticated
using (public.is_admin_user(auth.uid()));
