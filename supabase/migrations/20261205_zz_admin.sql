begin;
-- Existing logistics accounts retain their identity, but become buyers (no seller privileges).
alter table public.profiles drop constraint if exists profiles_role_check;
update public.profiles set role='buyer' where role::text='logistics';
alter table public.profiles add constraint profiles_role_check check(role::text in ('supplier','manufacturer','buyer','recycler','admin'));
create or replace function public.ecocycle_moderate(target_table text,target_id text,new_status text,reason_text text default null) returns void language plpgsql security definer set search_path=public as $$
declare n integer; begin
 if public.ecocycle_role() is distinct from 'admin' then raise exception 'Admin only'; end if;
 if target_table is null or target_table not in ('raw_materials','products') or new_status is null or new_status not in ('approved','rejected','hidden') then raise exception 'Invalid moderation'; end if;
 execute format('update public.%I set moderation_status=$1 where id::text=$2',target_table) using new_status,target_id;
 get diagnostics n=row_count; if n<>1 then raise exception 'Listing not found'; end if;
 insert into public.moderation_history(target_table,target_id,status,reason,actor_id) values(target_table,target_id,new_status,reason_text,auth.uid());
end $$;
create or replace function public.ecocycle_delete_listing(target_table text,target_id text) returns void language plpgsql security definer set search_path=public as $$
declare n integer; begin
 if public.ecocycle_role() is distinct from 'admin' then raise exception 'Admin only'; end if;
 if target_table is null or target_table not in ('raw_materials','products') then raise exception 'Invalid table'; end if;
 execute format('delete from public.%I where id::text=$1',target_table) using target_id;
 get diagnostics n=row_count; if n<>1 then raise exception 'Listing not found'; end if;
 insert into public.moderation_history(target_table,target_id,status,reason,actor_id) values(target_table,target_id,'deleted',null,auth.uid());
end $$;
revoke all on function public.ecocycle_delete_listing(text,text) from public;
grant execute on function public.ecocycle_delete_listing(text,text) to authenticated;
revoke all on function public.ecocycle_moderate(text,text,text,text) from public;
grant execute on function public.ecocycle_moderate(text,text,text,text) to authenticated;
commit;
