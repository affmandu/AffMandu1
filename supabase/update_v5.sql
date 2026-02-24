-- AffMandu v5: program draft/publish status

alter table public.programs
  add column if not exists status text;

update public.programs
set status = 'published'
where status is null;

alter table public.programs
  alter column status set default 'published';

alter table public.programs
  alter column status set not null;

alter table public.programs
  drop constraint if exists programs_status_check;

alter table public.programs
  add constraint programs_status_check check (status in ('draft', 'published'));

create index if not exists idx_programs_status on public.programs(status);
