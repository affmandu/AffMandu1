-- AffMandu v9: admin input validation + safe URL constraints

-- Normalize legacy URL/domain data before adding constraints so the migration can
-- run safely on an existing dataset.

update public.networks
set website = case
  when website is null then website
  when btrim(website) = '' then website
  when btrim(website) ~* '^https?://' then btrim(website)
  when btrim(website) ~* '^[a-z][a-z0-9+.-]*://' then regexp_replace(btrim(website), '^[a-z][a-z0-9+.-]*://', 'https://', 'i')
  else 'https://' || btrim(website)
end
where website is not null;

update public.programs
set affiliate_link = case
  when affiliate_link is null then null
  when btrim(affiliate_link) = '' then null
  when btrim(affiliate_link) ~* '^https?://' then btrim(affiliate_link)
  when btrim(affiliate_link) ~* '^[a-z][a-z0-9+.-]*:' then null
  else 'https://' || btrim(affiliate_link)
end
where affiliate_link is not null;

with normalized_domains as (
  select
    slug,
    nullif(
      lower(
        regexp_replace(
          regexp_replace(
            regexp_replace(
              regexp_replace(btrim(coalesce(domain, '')), '^https?://', '', 'i'),
              '^www\.',
              '',
              'i'
            ),
            '[:/?#].*$',
            ''
          ),
          '\\s+',
          '',
          'g'
        )
      ),
      ''
    ) as normalized_domain
  from public.brands
),
ranked_domains as (
  select
    slug,
    case
      when normalized_domain is null then null
      when normalized_domain ~* '^(?!-)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'
        then case
          when row_number() over (partition by normalized_domain order by slug) = 1 then normalized_domain
          else null
        end
      else null
    end as final_domain
  from normalized_domains
)
update public.brands as b
set domain = r.final_domain
from ranked_domains as r
where b.slug = r.slug
  and b.domain is distinct from r.final_domain;

-- Categories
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

-- Networks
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

-- Brands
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

-- Programs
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
