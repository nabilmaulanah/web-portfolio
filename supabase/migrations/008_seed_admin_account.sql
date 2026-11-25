-- ============================================================================
-- 008_seed_admin_account.sql
-- Web Portfolio Paramadina - setel role admin pada akun yang sudah terdaftar
-- Jalankan melalui Supabase SQL Editor.
--
-- CARA PAKAI:
--  1. Daftarkan akun terlebih dahulu melalui halaman /register di aplikasi
--     (contoh: admin@paramadina.ac.id / password yang kuat).
--  2. Jalankan SQL ini untuk mengubah role menjadi 'admin'.
--  3. Login dengan email dan password yang didaftarkan.
--
-- Catatan: Tidak mengubah tabel auth.users (dikelola Supabase Auth).
-- Hanya mengubah public.user_pengguna agar idempoten dan aman.
-- ============================================================================

-- Ubah role menjadi 'admin' pada email yang ditentukan pw=adminajani
update public.user_pengguna
set role = 'admin',
    visibility = 'Public',
    updated_at = now()
where email = 'admin@paramadina.ac.id';

-- Jika baris belum ada (misal trigger belum menciptakannya), sisipkan baru
-- dengan mengacu pada auth.users agar id-nya cocok.
insert into public.user_pengguna (
  id, nama, nim, prodi, angkatan, email, role, visibility, created_at, updated_at
)
select
  au.id,
  'Administrator',
  'ADMIN0001',
  'Teknik Informatika',
  2024,
  'admin@paramadina.ac.id',
  'admin',
  'Public',
  now(),
  now()
from auth.users au
where au.email = 'admin@paramadina.ac.id'
  and not exists (
    select 1 from public.user_pengguna up where up.id = au.id
  );

-- Pastikan profil kosong tersedia
insert into public.profile (user_id)
select id from auth.users where email = 'admin@paramadina.ac.id'
on conflict (user_id) do nothing;

-- Verifikasi akun admin
select
  u.id,
  u.nama,
  u.nim,
  u.email,
  u.role,
  u.visibility,
  u.created_at
from public.user_pengguna u
where u.email = 'admin@paramadina.ac.id';
