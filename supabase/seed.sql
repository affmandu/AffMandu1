-- AffMandu seed data

insert into public.categories (slug, name, description, accent, seo_title, seo_description)
values
  ('saas', 'SaaS', 'Subscription products, software suites, and workflow tools.', '#ff6b2c', 'SaaS Affiliate Programs', 'Compare SaaS affiliate programs by commission, cookie duration, and payout model.'),
  ('creator-tools', 'Creator Tools', 'Newsletter, design, editing, and growth platforms for creators.', '#2d8cff', 'Creator Tools Affiliate Programs', 'Discover creator-focused affiliate programs for design, newsletter, and growth tools.'),
  ('finance', 'Finance', 'Fintech products, payments, cards, and money management tools.', '#1f9d65', 'Finance Affiliate Programs', 'Explore finance and fintech affiliate programs with payout and approval details.'),
  ('ecommerce', 'E-Commerce', 'Store builders, payments, and selling infrastructure.', '#7a5cff', 'E-Commerce Affiliate Programs', 'Find ecommerce affiliate programs for store builders, payments, and seller tools.'),
  ('security', 'Security', 'Privacy, VPN, and protection-focused products.', '#ff3366', 'Security Affiliate Programs', 'Review security and VPN affiliate programs with cookie and payout context.'),
  ('travel', 'Travel', 'Travel-first apps, roaming services, and global utilities.', '#ff9f1c', 'Travel Affiliate Programs', 'Compare travel affiliate programs for eSIM, roaming, and global utility brands.')
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  accent = excluded.accent,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

insert into public.networks (slug, name, website, description, payout_window, avg_approval, support_level, seo_title, seo_description)
values
  ('impact', 'Impact', 'https://impact.com', 'Enterprise-grade partnership platform with reliable tracking and payout tooling.', 'Net-30', '3-7 days', 'Dedicated partner managers', 'Impact Affiliate Network', 'Browse affiliate programs listed on Impact with payout and approval insights.'),
  ('partnerstack', 'PartnerStack', 'https://partnerstack.com', 'B2B SaaS-focused affiliate and partner ecosystem platform.', 'Net-45', '2-5 days', 'Built for B2B SaaS programs', 'PartnerStack Affiliate Network', 'See PartnerStack programs and compare affiliate terms in one place.'),
  ('cj', 'CJ Affiliate', 'https://www.cj.com', 'Large affiliate network with global advertisers across multiple verticals.', 'Net-30', '5-10 days', 'Large advertiser catalog', 'CJ Affiliate Network', 'Explore CJ Affiliate programs with payout windows and approval times.'),
  ('shareasale', 'ShareASale', 'https://www.shareasale.com', 'Broad marketplace with niche and long-tail affiliate opportunities.', 'Net-20', '2-6 days', 'Long-tail niche programs', 'ShareASale Affiliate Network', 'Browse ShareASale affiliate opportunities tracked in AffMandu.')
on conflict (slug) do update
set
  name = excluded.name,
  website = excluded.website,
  description = excluded.description,
  payout_window = excluded.payout_window,
  avg_approval = excluded.avg_approval,
  support_level = excluded.support_level,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

insert into public.brands (slug, name, short_code, location, domain, network_slug, summary, seo_title, seo_description)
values
  ('notion', 'Notion', 'NO', 'San Francisco, US', 'notion.so', 'partnerstack', 'Connected workspace platform with strong creator and startup adoption.', 'Notion Affiliate Program', 'See Notion affiliate payout terms, cookie duration, and network routing.'),
  ('hubspot', 'HubSpot', 'HS', 'Cambridge, US', 'hubspot.com', 'impact', 'CRM and marketing platform for scaling teams and agencies.', 'HubSpot Affiliate Program', 'Explore HubSpot affiliate programs and see whether offers are network-based or direct.'),
  ('nordvpn', 'NordVPN', 'NV', 'Vilnius, LT', 'nordvpn.com', 'cj', 'Consumer privacy and VPN provider with global demand.', 'NordVPN Affiliate Program', 'Review NordVPN affiliate commission, payout model, and application flow.'),
  ('airalo', 'Airalo', 'AR', 'Singapore', 'airalo.com', 'impact', 'eSIM marketplace helping travelers stay connected globally.', 'Airalo Affiliate Program', 'Check Airalo affiliate offer details, cookies, and approval timeline.'),
  ('framer', 'Framer', 'FR', 'Amsterdam, NL', 'framer.com', 'partnerstack', 'No-code website builder used by modern design teams.', 'Framer Affiliate Program', 'Compare Framer affiliate terms and related creator-tool offers.'),
  ('canva', 'Canva', 'CA', 'Sydney, AU', 'canva.com', null, 'Visual communication platform with direct in-house partner terms.', 'Canva In-House Affiliate Program', 'See Canva direct affiliate details without network intermediaries.'),
  ('beehiiv', 'Beehiiv', 'BH', 'New York, US', 'beehiiv.com', null, 'Newsletter-first publishing platform with creator-focused payouts.', 'Beehiiv Affiliate Program', 'Understand Beehiiv direct referral terms, payout structure, and cookie window.'),
  ('wise', 'Wise', 'WI', 'London, UK', 'wise.com', null, 'Cross-border payments infrastructure with direct referral partnerships.', 'Wise Affiliate Program', 'Review Wise direct affiliate/referral program details and qualification context.')
on conflict (slug) do update
set
  name = excluded.name,
  short_code = excluded.short_code,
  location = excluded.location,
  domain = excluded.domain,
  network_slug = excluded.network_slug,
  summary = excluded.summary,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

insert into public.programs (
  slug,
  name,
  brand_slug,
  category_slug,
  type,
  network_slug,
  commission,
  payout_model,
  cookie_days,
  approval_time,
  epc,
  affiliate_link,
  seo_title,
  seo_description
)
values
  ('notion-affiliate-program', 'Notion Affiliate Program', 'notion', 'saas', 'network', 'partnerstack', '50% first-year subscription revenue', 'Recurring', 90, '3-5 days', '$87', 'https://www.notion.so/help/guides/notion-affiliate-program', 'Notion Affiliate Program Commission and Cookie', 'Notion affiliate details including commission, payout model, and cookie duration.'),
  ('hubspot-solutions-affiliate', 'HubSpot Solutions Affiliate', 'hubspot', 'saas', 'network', 'impact', 'Up to $1,000 per product sale', 'CPA', 180, '5-7 days', '$112', 'https://www.hubspot.com/partners/affiliate-program', 'HubSpot Solutions Affiliate Program', 'HubSpot affiliate commission structure, cookie window, and network path.'),
  ('nordvpn-affiliate', 'NordVPN Affiliate Program', 'nordvpn', 'security', 'network', 'cj', 'Up to 40% per sale', 'Revenue Share', 30, '2-6 days', '$73', 'https://nordvpn.com/affiliate-program/', 'NordVPN Affiliate Program Terms', 'NordVPN affiliate payout model, cookie period, and approval estimate.'),
  ('airalo-partner-program', 'Airalo Partner Program', 'airalo', 'travel', 'network', 'impact', 'Up to 15% per order', 'Revenue Share', 30, '4-8 days', '$49', 'https://www.airalo.com/affiliate-program', 'Airalo Affiliate Partner Program', 'Airalo affiliate partner program with payout and cookie details.'),
  ('framer-affiliate-program', 'Framer Affiliate Program', 'framer', 'creator-tools', 'network', 'partnerstack', '50% first-year revenue share', 'Recurring', 60, '2-4 days', '$65', 'https://www.framer.com/affiliates/', 'Framer Affiliate Program', 'Framer affiliate offer with recurring payout structure and approval timeline.'),
  ('canva-inhouse-affiliates', 'Canva In-House Affiliates', 'canva', 'creator-tools', 'inhouse', null, 'Up to $36 per premium conversion', 'CPA', 30, '3-6 days', '$44', 'https://www.canva.com/affiliates/', 'Canva In-House Affiliate Program', 'Canva direct affiliate program details without network routing.'),
  ('beehiiv-creator-referrals', 'Beehiiv Creator Referrals', 'beehiiv', 'creator-tools', 'inhouse', null, '50% recurring for 12 months', 'Recurring', 60, '2-5 days', '$53', 'https://www.beehiiv.com/partners', 'Beehiiv Creator Referral Program', 'Beehiiv in-house referral and affiliate terms for creators.'),
  ('wise-direct-referrals', 'Wise Direct Referrals', 'wise', 'finance', 'inhouse', null, 'Tiered payout per verified transfer', 'CPA', 45, '5-9 days', '$58', 'https://wise.com/partners', 'Wise Direct Referral Program', 'Wise direct referral payout and approval expectations.'),
  ('shop-partner-pro', 'Shop Partner Pro', 'canva', 'ecommerce', 'inhouse', null, '12% on qualified store setup services', 'Revenue Share', 45, '4-7 days', '$39', 'https://www.canva.com/affiliates/', 'Shop Partner Pro Affiliate Program', 'Ecommerce-focused in-house affiliate offer with revenue share model.')
on conflict (slug) do update
set
  name = excluded.name,
  brand_slug = excluded.brand_slug,
  category_slug = excluded.category_slug,
  type = excluded.type,
  network_slug = excluded.network_slug,
  commission = excluded.commission,
  payout_model = excluded.payout_model,
  cookie_days = excluded.cookie_days,
  approval_time = excluded.approval_time,
  epc = excluded.epc,
  affiliate_link = excluded.affiliate_link,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

insert into public.featured_programs (program_slug, sort_order)
values
  ('notion-affiliate-program', 1),
  ('hubspot-solutions-affiliate', 2),
  ('canva-inhouse-affiliates', 3),
  ('nordvpn-affiliate', 4),
  ('beehiiv-creator-referrals', 5),
  ('wise-direct-referrals', 6)
on conflict (program_slug) do update
set
  sort_order = excluded.sort_order;
