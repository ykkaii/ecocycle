begin;

alter table public.platform_feedback
  add column if not exists status text not null default 'new',
  add column if not exists admin_note text,
  add column if not exists reviewed_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'platform_feedback_status_check'
      and conrelid = 'public.platform_feedback'::regclass
  ) then
    alter table public.platform_feedback
      add constraint platform_feedback_status_check
      check (status in ('new','in_progress','resolved'));
  end if;
end $$;

drop policy if exists "ecocycle feedback admin update" on public.platform_feedback;
create policy "ecocycle feedback admin update"
  on public.platform_feedback
  for update to authenticated
  using (public.ecocycle_role() = 'admin')
  with check (public.ecocycle_role() = 'admin');

grant update on public.platform_feedback to authenticated;

commit;
