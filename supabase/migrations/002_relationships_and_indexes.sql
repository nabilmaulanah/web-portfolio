-- ============================================================================
-- 002_relationships_and_indexes.sql
-- Index, helper function, dan trigger sinkronisasi auth.users -> user_pengguna.
-- Jalankan SETELAH 001_initial_schema.sql.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Index untuk performa query
-- ----------------------------------------------------------------------------
create index if not exists idx_user_pengguna_visibility on public.user_pengguna (visibility);
create index if not exists idx_user_pengguna_prodi on public.user_pengguna (prodi);
create index if not exists idx_user_pengguna_angkatan on public.user_pengguna (angkatan);
create index if not exists idx_user_pengguna_nama on public.user_pengguna (lower(nama));

create index if not exists idx_project_user on public.project (user_id);
create index if not exists idx_project_created on public.project (created_at desc);

create index if not exists idx_skill_user on public.skill (user_id);
create index if not exists idx_skill_name on public.skill (lower(nama_skill));
create index if not exists idx_skill_category on public.skill (category);

create index if not exists idx_certificate_user on public.certificate (user_id);
create index if not exists idx_experience_user on public.experience (user_id);
create index if not exists idx_skpi_user on public.skpi (user_id);
create index if not exists idx_skpi_status on public.skpi (status);
create index if not exists idx_contact_message_read on public.contact_message (is_read);

-- ----------------------------------------------------------------------------
-- Helper: cek apakah user saat ini admin.
-- SECURITY DEFINER agar tidak terjadi rekursi RLS saat membaca user_pengguna.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_pengguna u
    where u.id = auth.uid()
      and u.role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- Helper: cek apakah sebuah user_portfolio bersifat publik.
-- ----------------------------------------------------------------------------
create or replace function public.is_public_user(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_pengguna u
    where u.id = target
      and u.visibility = 'Public'
  );
$$;

-- ----------------------------------------------------------------------------
-- Cegah mahasiswa mengubah role miliknya sendiri menjadi admin.
-- Service role / SQL manual (auth.uid() null) tetap diizinkan.
-- ----------------------------------------------------------------------------
create or replace function public.prevent_self_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null
       and auth.uid() = old.id
       and not public.is_admin() then
      new.role := old.role;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.user_pengguna;
create trigger trg_prevent_role_escalation
  before update on public.user_pengguna
  for each row execute function public.prevent_self_role_escalation();

-- ----------------------------------------------------------------------------
-- Sinkronisasi pendaftaran Supabase Auth -> tabel aplikasi.
-- Metadata yang dikirim saat signUp:
--   { "nama": "...", "nim": "...", "prodi": "...", "angkatan": 2024 }
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nama text;
  v_nim text;
  v_prodi text;
  v_angkatan int;
begin
  v_nama := coalesce(nullif(new.raw_user_meta_data->>'nama', ''),
                     split_part(coalesce(new.email, 'mahasiswa'), '@', 1));
  v_nim := nullif(new.raw_user_meta_data->>'nim', '');
  if v_nim is null then
    v_nim := 'NIM-' || left(new.id::text, 8);
  end if;
  v_prodi := coalesce(nullif(new.raw_user_meta_data->>'prodi', ''), 'Belum diisi');
  v_angkatan := coalesce(
    nullif(new.raw_user_meta_data->>'angkatan', '')::int,
    extract(year from now())::int
  );

  insert into public.user_pengguna (id, nama, nim, prodi, angkatan, email)
  values (new.id, v_nama, v_nim, v_prodi, v_angkatan, coalesce(new.email, ''))
  on conflict (id) do nothing;

  insert into public.profile (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
