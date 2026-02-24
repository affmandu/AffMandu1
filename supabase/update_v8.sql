-- AffMandu v8: security hardening for analytics tracking + admin policy hygiene

-- Restrict who can probe admin membership.
revoke execute on function public.is_admin_user(uuid) from anon;
grant execute on function public.is_admin_user(uuid) to authenticated, service_role;

-- Add explicit write policies for admin_users (service role only).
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

-- Add explicit admin-only write policies for featured_programs.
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

-- Add length constraints to reduce abuse/data poisoning on click analytics inserts.
alter table public.affiliate_click_events
  drop constraint if exists affiliate_click_events_destination_url_length,
  drop constraint if exists affiliate_click_events_source_path_length,
  drop constraint if exists affiliate_click_events_placement_length,
  drop constraint if exists affiliate_click_events_referrer_length,
  drop constraint if exists affiliate_click_events_user_agent_length;

alter table public.affiliate_click_events
  add constraint affiliate_click_events_destination_url_length
    check (char_length(destination_url) <= 2048),
  add constraint affiliate_click_events_source_path_length
    check (source_path is null or char_length(source_path) <= 512),
  add constraint affiliate_click_events_placement_length
    check (char_length(placement) <= 120),
  add constraint affiliate_click_events_referrer_length
    check (referrer is null or char_length(referrer) <= 2048),
  add constraint affiliate_click_events_user_agent_length
    check (user_agent is null or char_length(user_agent) <= 1024);

-- Tighten public insert policy (still open to anon/auth for UX, but bounded).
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
