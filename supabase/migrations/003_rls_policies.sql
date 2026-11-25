-- ============================================================================
-- 003_rls_policies.sql
-- Row Level Security untuk seluruh tabel.
-- Jalankan SETELAH 002_relationships_and_indexes.sql.
--
-- Prinsip:
--  * Data privat hanya untuk pemilik dan admin.
--  * Data portfolio hanya terbuka jika visibility = 'Public'.
--  * API tetap memverifikasi session & ownership di server (defense in depth).
-- ============================================================================

alter table public.user_pengguna    enable row level security;
alter table public.profile          enable row level security;
alter table public.project          enable row level security;
alter table public.skill            enable row level security;
alter table public.certificate      enable row level security;
alter table public.experience       enable row level security;
alter table public.contact_message  enable row level security;
alter table public.skpi             enable row level security;

-- ----------------------------------------------------------------------------
-- user_pengguna
-- ----------------------------------------------------------------------------
drop policy if exists "user_pengguna_select" on public.user_pengguna;
create policy "user_pengguna_select"
  on public.user_pengguna for select
  to authenticated, anon
  using (
    visibility = 'Public'
    or id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "user_pengguna_insert_self" on public.user_pengguna;
create policy "user_pengguna_insert_self"
  on public.user_pengguna for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "user_pengguna_update_self_or_admin" on public.user_pengguna;
create policy "user_pengguna_update_self_or_admin"
  on public.user_pengguna for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "user_pengguna_delete_self_or_admin" on public.user_pengguna;
create policy "user_pengguna_delete_self_or_admin"
  on public.user_pengguna for delete
  to authenticated
  using (id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- profile
-- ----------------------------------------------------------------------------
drop policy if exists "profile_select" on public.profile;
create policy "profile_select"
  on public.profile for select
  to authenticated, anon
  using (
    user_id = auth.uid()
    or public.is_admin()
    or public.is_public_user(user_id)
  );

drop policy if exists "profile_insert_self" on public.profile;
create policy "profile_insert_self"
  on public.profile for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "profile_update_self_or_admin" on public.profile;
create policy "profile_update_self_or_admin"
  on public.profile for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "profile_delete_self_or_admin" on public.profile;
create policy "profile_delete_self_or_admin"
  on public.profile for delete
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- Helper macro (manual, karena policy per tabel ditulis eksplisit)
-- project / skill / certificate / experience memiliki pola identik.
-- ----------------------------------------------------------------------------

-- project
drop policy if exists "project_select" on public.project;
create policy "project_select" on public.project for select
  to authenticated, anon
  using (user_id = auth.uid() or public.is_admin() or public.is_public_user(user_id));

drop policy if exists "project_write_owner" on public.project;
create policy "project_write_owner" on public.project for all
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- skill
drop policy if exists "skill_select" on public.skill;
create policy "skill_select" on public.skill for select
  to authenticated, anon
  using (user_id = auth.uid() or public.is_admin() or public.is_public_user(user_id));

drop policy if exists "skill_write_owner" on public.skill;
create policy "skill_write_owner" on public.skill for all
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- certificate
drop policy if exists "certificate_select" on public.certificate;
create policy "certificate_select" on public.certificate for select
  to authenticated, anon
  using (user_id = auth.uid() or public.is_admin() or public.is_public_user(user_id));

drop policy if exists "certificate_write_owner" on public.certificate;
create policy "certificate_write_owner" on public.certificate for all
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- experience
drop policy if exists "experience_select" on public.experience;
create policy "experience_select" on public.experience for select
  to authenticated, anon
  using (user_id = auth.uid() or public.is_admin() or public.is_public_user(user_id));

drop policy if exists "experience_write_owner" on public.experience;
create policy "experience_write_owner" on public.experience for all
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- contact_message : siapa saja boleh kirim, hanya admin yang membaca
-- ----------------------------------------------------------------------------
drop policy if exists "contact_message_insert_public" on public.contact_message;
create policy "contact_message_insert_public"
  on public.contact_message for insert
  to anon, authenticated
  with check (length(trim(name)) > 0 and length(trim(email)) > 0 and length(trim(message)) > 0);

drop policy if exists "contact_message_admin_read" on public.contact_message;
create policy "contact_message_admin_read"
  on public.contact_message for select
  to authenticated
  using (public.is_admin());

drop policy if exists "contact_message_admin_update" on public.contact_message;
create policy "contact_message_admin_update"
  on public.contact_message for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "contact_message_admin_delete" on public.contact_message;
create policy "contact_message_admin_delete"
  on public.contact_message for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- skpi : mahasiswa melihat miliknya, admin mengelola keputusan
-- ----------------------------------------------------------------------------
drop policy if exists "skpi_select" on public.skpi;
create policy "skpi_select"
  on public.skpi for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "skpi_insert_self" on public.skpi;
create policy "skpi_insert_self"
  on public.skpi for insert
  to authenticated
  with check (user_id = auth.uid() and status = 'MENUNGGU');

drop policy if exists "skpi_admin_update" on public.skpi;
create policy "skpi_admin_update"
  on public.skpi for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "skpi_admin_delete" on public.skpi;
create policy "skpi_admin_delete"
  on public.skpi for delete
  to authenticated
  using (public.is_admin());
