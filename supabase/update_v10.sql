-- AffMandu v10: lock down public community inserts (use Edge Function + reCAPTCHA)

drop policy if exists "public_insert_program_suggestions" on public.program_suggestions;
drop policy if exists "public_insert_newsletter_signups" on public.newsletter_signups;
