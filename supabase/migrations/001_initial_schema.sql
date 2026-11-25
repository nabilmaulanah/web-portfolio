-- ============================================================================
-- 001_initial_schema.sql
-- Web Portfolio Paramadina - core schema (Supabase / PostgreSQL)
-- Jalankan file ini PERTAMA melalui Supabase SQL Editor.
--
-- Catatan:
--  * Identitas autentikasi memakai auth.users.id (UUID) dari Supabase Auth.
--  * Password TIDAK disimpan di tabel aplikasi (ditangani Supabase Auth).
--  * Nama tabel dipertahankan dari skema MySQL sebelumnya agar konsisten.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- updated_at helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- user_pengguna : identitas mahasiswa, terhubung 1:1 dengan auth.users
-- ----------------------------------------------------------------------------
create table if not exists public.user_pengguna (
  id uuid primary key references auth.users(id) on delete cascade,
  nama varchar(100) not null,
  nim varchar(30) not null unique,
  prodi varchar(100) not null,
  angkatan integer not null,
  email varchar(150) not null unique,
  role varchar(20) not null default 'student'
    check (role in ('student', 'admin')),
  visibility varchar(20) not null default 'Public'
    check (visibility in ('Public', 'Private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.user_pengguna is
  'Profil identitas mahasiswa; id = auth.users.id. Password dikelola Supabase Auth.';

-- ----------------------------------------------------------------------------
-- profile : data profil tambahan (1:1)
-- ----------------------------------------------------------------------------
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique
    references public.user_pengguna(id) on delete cascade,
  foto text,
  bio text,
  alamat varchar(255),
  no_hp varchar(30),
  linkedin varchar(255),
  github varchar(255),
  website varchar(255),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- project (1:N)
-- ----------------------------------------------------------------------------
create table if not exists public.project (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_pengguna(id) on delete cascade,
  title varchar(150) not null,
  description text,
  github varchar(255),
  demo varchar(255),
  image text,
  tech_stack varchar(255),
  status varchar(20) not null default 'Progress'
    check (status in ('Progress', 'Selesai', 'Draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- skill (1:N)
-- ----------------------------------------------------------------------------
create table if not exists public.skill (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_pengguna(id) on delete cascade,
  category varchar(50) not null,
  nama_skill varchar(100) not null,
  level_skill varchar(50),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- certificate (1:N)
-- ----------------------------------------------------------------------------
create table if not exists public.certificate (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_pengguna(id) on delete cascade,
  title varchar(150) not null,
  issuer varchar(100) not null,
  year varchar(10) not null,
  image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- experience (1:N)
-- ----------------------------------------------------------------------------
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_pengguna(id) on delete cascade,
  jabatan varchar(100) not null,
  organisasi varchar(150) not null,
  description text,
  start_date date not null,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- contact_message
-- ----------------------------------------------------------------------------
create table if not exists public.contact_message (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null,
  email varchar(150) not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- skpi (1:1) : pengajuan Surat Keterangan Pendamping Ijazah
-- ----------------------------------------------------------------------------
create table if not exists public.skpi (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique
    references public.user_pengguna(id) on delete cascade,
  status varchar(20) not null default 'MENUNGGU'
    check (status in ('MENUNGGU', 'DIPROSES', 'DISETUJUI', 'DITOLAK')),
  file_pdf text,
  catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Trigger updated_at untuk tabel yang memilikinya
-- ----------------------------------------------------------------------------
drop trigger if exists trg_user_pengguna_updated on public.user_pengguna;
create trigger trg_user_pengguna_updated
  before update on public.user_pengguna
  for each row execute function public.set_updated_at();

drop trigger if exists trg_profile_updated on public.profile;
create trigger trg_profile_updated
  before update on public.profile
  for each row execute function public.set_updated_at();

drop trigger if exists trg_project_updated on public.project;
create trigger trg_project_updated
  before update on public.project
  for each row execute function public.set_updated_at();

drop trigger if exists trg_certificate_updated on public.certificate;
create trigger trg_certificate_updated
  before update on public.certificate
  for each row execute function public.set_updated_at();

drop trigger if exists trg_experience_updated on public.experience;
create trigger trg_experience_updated
  before update on public.experience
  for each row execute function public.set_updated_at();

drop trigger if exists trg_skpi_updated on public.skpi;
create trigger trg_skpi_updated
  before update on public.skpi
  for each row execute function public.set_updated_at();
