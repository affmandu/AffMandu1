-- AffMandu incremental update (SEO fields + backfill)

alter table public.categories add column if not exists seo_title text;
alter table public.categories add column if not exists seo_description text;

alter table public.networks add column if not exists seo_title text;
alter table public.networks add column if not exists seo_description text;

alter table public.brands add column if not exists seo_title text;
alter table public.brands add column if not exists seo_description text;

alter table public.programs add column if not exists seo_title text;
alter table public.programs add column if not exists seo_description text;

update public.categories
set
  seo_title = coalesce(seo_title, name || ' Affiliate Programs'),
  seo_description = coalesce(seo_description, description)
where seo_title is null or seo_description is null;

update public.networks
set
  seo_title = coalesce(seo_title, name || ' Affiliate Network'),
  seo_description = coalesce(seo_description, description)
where seo_title is null or seo_description is null;

update public.brands
set
  seo_title = coalesce(seo_title, name || ' Affiliate Programs'),
  seo_description = coalesce(seo_description, summary)
where seo_title is null or seo_description is null;

update public.programs
set
  seo_title = coalesce(seo_title, name),
  seo_description = coalesce(
    seo_description,
    name || ' by ' || initcap(replace(brand_slug, '-', ' ')) || '. Commission: ' || commission
  )
where seo_title is null or seo_description is null;

create index if not exists idx_categories_seo_title on public.categories(seo_title);
create index if not exists idx_networks_seo_title on public.networks(seo_title);
create index if not exists idx_brands_seo_title on public.brands(seo_title);
create index if not exists idx_programs_seo_title on public.programs(seo_title);
