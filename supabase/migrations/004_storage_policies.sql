-- ============================================================================
-- 004_storage_policies.sql
-- Supabase Storage bucket + kebijakan akses.
-- Jalankan SETELAH 003_rls_policies.sql.
--
-- Struktur path yang dipakai aplikasi:
--   <bucket>/<user_id>/<timestamp>-<filename>
-- sehingga pemilik file dapat diverifikasi dari folder pertama.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-images', 'profile-images', true, 5242880,
    array['image/jpeg','image/png','image/webp','image/gif']),
  ('project-images', 'project-images', true, 5242880,
    array['image/jpeg','image/png','image/webp','image/gif']),
  ('certificate-images', 'certificate-images', true, 5242880,
    array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- Baca publik untuk gambar portfolio
-- ----------------------------------------------------------------------------
drop policy if exists "storage_public_read_images" on storage.objects;
create policy "storage_public_read_images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('profile-images', 'project-images', 'certificate-images'));

-- ----------------------------------------------------------------------------
-- Upload: hanya ke folder milik sendiri
-- ----------------------------------------------------------------------------
drop policy if exists "storage_insert_own_images" on storage.objects;
create policy "storage_insert_own_images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('profile-images', 'project-images', 'certificate-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_update_own_images" on storage.objects;
create policy "storage_update_own_images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('profile-images', 'project-images', 'certificate-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('profile-images', 'project-images', 'certificate-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_delete_own_images" on storage.objects;
create policy "storage_delete_own_images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('profile-images', 'project-images', 'certificate-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
