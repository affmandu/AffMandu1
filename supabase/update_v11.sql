-- Fix brands_domain_format regex escaping (valid domains like canva.com were rejected)

alter table public.brands
  drop constraint if exists brands_domain_format;

alter table public.brands
  add constraint brands_domain_format
    check (
      domain is null
      or domain ~* '^(?!-)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'
    );
