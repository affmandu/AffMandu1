-- AffMandu v7: admin review updates for program suggestions

drop policy if exists "admin_update_program_suggestions" on public.program_suggestions;
create policy "admin_update_program_suggestions"
on public.program_suggestions
for update
to authenticated
using (public.is_admin_user(auth.uid()))
with check (public.is_admin_user(auth.uid()));
