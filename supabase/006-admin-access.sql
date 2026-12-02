begin;
create or replace function public.is_agency_admin() returns boolean language sql stable set search_path='' as $$ select coalesce(auth.jwt()->'app_metadata'->'agency_admin' = 'true'::jsonb,false) $$;
revoke all on function public.is_agency_admin() from public;
grant execute on function public.is_agency_admin() to authenticated;
do $$ declare t text; begin foreach t in array array['clients','projects','project_sections','visual_identities','artifacts','concepts','client_members'] loop
execute format('drop policy if exists agency_admin_read on public.%I',t);
execute format('create policy agency_admin_read on public.%I for select to authenticated using (public.is_agency_admin())',t);
end loop; end $$;
drop policy if exists agency_admin_asset_read on storage.objects;
create policy agency_admin_asset_read on storage.objects for select to authenticated using(bucket_id='client-artifacts' and public.is_agency_admin());
commit;
