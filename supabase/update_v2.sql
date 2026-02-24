-- AffMandu incremental update (domain/logo + affiliate links + network admin CRUD)

alter table public.brands add column if not exists domain text;

create unique index if not exists idx_brands_domain_unique
on public.brands(domain)
where domain is not null;

create index if not exists idx_brands_domain on public.brands(domain);

alter table public.programs add column if not exists affiliate_link text;
alter table public.networks add column if not exists description text;

update public.networks
set description = coalesce(description, support_level, 'Affiliate network')
where description is null;

-- Optional backfill for existing seed slugs
update public.brands
set domain = case slug
  when 'notion' then 'notion.so'
  when 'hubspot' then 'hubspot.com'
  when 'nordvpn' then 'nordvpn.com'
  when 'airalo' then 'airalo.com'
  when 'framer' then 'framer.com'
  when 'canva' then 'canva.com'
  when 'beehiiv' then 'beehiiv.com'
  when 'wise' then 'wise.com'
  else domain
end
where slug in ('notion', 'hubspot', 'nordvpn', 'airalo', 'framer', 'canva', 'beehiiv', 'wise');

update public.networks
set description = case slug
  when 'impact' then 'Enterprise-grade partnership platform with reliable tracking and payout tooling.'
  when 'partnerstack' then 'B2B SaaS-focused affiliate and partner ecosystem platform.'
  when 'cj' then 'Large affiliate network with global advertisers across multiple verticals.'
  when 'shareasale' then 'Broad marketplace with niche and long-tail affiliate opportunities.'
  else description
end
where slug in ('impact', 'partnerstack', 'cj', 'shareasale');

-- Enable network CRUD for admin users
create or replace function public.is_admin_user(candidate uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = candidate
  );
$$;

grant execute on function public.is_admin_user(uuid) to anon, authenticated, service_role;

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
