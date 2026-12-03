begin;
create policy agency_artifact_update on public.artifacts for update to authenticated using(public.is_agency_admin()) with check(public.is_agency_admin());
create policy agency_artifact_insert on public.artifacts for insert to authenticated with check(public.is_agency_admin());
create policy agency_artifact_delete on public.artifacts for delete to authenticated using(public.is_agency_admin());
create policy agency_identity_update on public.visual_identities for update to authenticated using(public.is_agency_admin()) with check(public.is_agency_admin());
create policy agency_identity_delete on public.visual_identities for delete to authenticated using(public.is_agency_admin());
create policy agency_asset_edit_upload on storage.objects for insert to authenticated with check(public.is_agency_admin() and bucket_id='client-artifacts' and (storage.foldername(name))[1]='asset-edits');
commit;
