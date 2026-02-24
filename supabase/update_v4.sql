-- AffMandu v4: affiliate click tracking

create table if not exists public.affiliate_click_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('program_apply')),
  program_slug text not null references public.programs(slug) on update cascade on delete cascade,
  brand_slug text references public.brands(slug) on update cascade on delete set null,
  network_slug text references public.networks(slug) on update cascade on delete set null,
  destination_url text not null,
  source_path text,
  placement text not null default 'program_page_cta',
  referrer text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_affiliate_click_events_program_slug
  on public.affiliate_click_events(program_slug);

create index if not exists idx_affiliate_click_events_created_at
  on public.affiliate_click_events(created_at desc);

create index if not exists idx_affiliate_click_events_event_type
  on public.affiliate_click_events(event_type);

alter table public.affiliate_click_events enable row level security;

drop policy if exists "public_insert_affiliate_click_events" on public.affiliate_click_events;
create policy "public_insert_affiliate_click_events"
on public.affiliate_click_events
for insert
to anon, authenticated
with check (true);

drop policy if exists "admin_read_affiliate_click_events" on public.affiliate_click_events;
create policy "admin_read_affiliate_click_events"
on public.affiliate_click_events
for select
to authenticated
using (public.is_admin_user(auth.uid()));
