
-- Políticas básicas sobre storage.objects para los buckets creados.
create policy "storage_authenticated_read"
  on storage.objects for select to authenticated
  using (bucket_id in ('company-documents','generated-reports','evidences','avatars'));

create policy "storage_authenticated_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('company-documents','generated-reports','evidences','avatars'));

create policy "storage_owner_update"
  on storage.objects for update to authenticated
  using (bucket_id in ('company-documents','generated-reports','evidences','avatars')
    and (owner = auth.uid() or public.has_role(auth.uid(),'admin')));

create policy "storage_owner_delete"
  on storage.objects for delete to authenticated
  using (bucket_id in ('company-documents','generated-reports','evidences','avatars')
    and (owner = auth.uid() or public.has_role(auth.uid(),'admin')));
