# 16 — Migrasi ke Supabase & Arsitektur Terbaru

Dokumen ini adalah **sumber kebenaran terkini** untuk arsitektur aplikasi
setelah migrasi dari MySQL/Prisma/bcrypt/localStorage ke Supabase. Dokumen
`01`–`15` mendokumentasikan kondisi legacy sebelum migrasi dan sebagian isinya
sudah tidak berlaku.

## Ringkasan perubahan

| Aspek | Sebelum | Sesudah |
|-------|---------|---------|
| Database | MySQL + Prisma | Supabase PostgreSQL + `@supabase/supabase-js` |
| Auth | bcrypt + localStorage | Supabase Auth (cookie via `@supabase/ssr`) |
| Identitas | `user_pengguna.id` integer | UUID = `auth.users.id` |
| Otorisasi | pengecekan manual di API | RLS + pengecekan sesi di API |
| File | upload lokal | Supabase Storage (3 bucket publik) |
| Proteksi route | `middleware.ts` | `proxy.ts` (Next.js 16) |
| Sesi client | `localStorage` | cookie http-only + `UserProvider` |

`prisma/`, dependency Prisma/bcrypt, dan semua penggunaan `localStorage` telah
dihapus.

## Skema database

Nama tabel dipertahankan agar kompatibel dengan data lama.

| Tabel | Keterangan |
|-------|-----------|
| `user_pengguna` | Profil akun (id = auth user id, nama, nim, prodi, angkatan, email, role, visibility) |
| `profile` | Bio, alamat, no_hp, linkedin, github, website, foto |
| `project` | Project portofolio + gambar |
| `skill` | Skill per kategori + level |
| `certificate` | Sertifikat + gambar |
| `experience` | Pengalaman organisasi/kerja |
| `contact_message` | Pesan formulir kontak landing page |
| `skpi` | Pengajuan SKPI + status + catatan admin |
| `user_connections` | Koneksi mutual (pending/accepted/rejected/cancelled) |
| `notifications` | Notifikasi per user |
| `resumes` | CV Career Studio (JSONB `content`, template, default) |

Nilai penting:

- `role`: `student` | `admin`
- `visibility`: `Public` | `Private`
- `skpi.status`: `MENUNGGU` | `DIPROSES` | `DISETUJUI` | `DITOLAK`
- `user_connections.status`: `pending` | `accepted` | `rejected` | `cancelled`

### Migrasi

Jalankan berurutan di SQL Editor Supabase:

```
001_initial_schema.sql          tabel inti + trigger updated_at
002_relationships_and_indexes.sql  index, is_admin(), guard role, handle_new_user
003_rls_policies.sql            RLS seluruh tabel inti
004_storage_policies.sql        3 bucket + policy folder pemilik
005_social_connections.sql      koneksi, notifikasi, guard status
006_ats_resumes.sql             resumes + satu default per user
007_connection_functions.sql    RPC request_connection / respond_connection
```

## Autentikasi

- `lib/supabase/client.ts` — browser client.
- `lib/supabase/server.ts` — server client berbasis cookie.
- `lib/supabase/admin.ts` — service-role client (server-only).
- `lib/auth.ts` — `getSessionUser`, `requireUser`, `requireAdmin`; memuat profil
  gabungan `user_pengguna` + `profile`.
- `proxy.ts` — redirect ke `/login` untuk route terlindungi dan redirect user
  login dari halaman auth.

Route terlindungi: `/dashboard`, `/profile`, `/connections`, `/notifications`,
`/cv-builder`, `/cv`, `/skpi`, `/admin`.

Alur password:

1. `/forgot-password` → `POST /api/auth/forgot-password` → email Supabase.
2. Link mengarah ke `/auth/callback` → menukar code menjadi sesi.
3. `/reset-password` → `supabase.auth.updateUser({ password })`.

## API

Semua endpoint memakai sesi cookie dan mengembalikan JSON. Endpoint tulis
memverifikasi kepemilikan; RLS menjadi lapisan pertahanan kedua.

### Auth

| Method | Path | Fungsi |
|--------|------|--------|
| POST | `/api/auth/register` | Daftar akun + profil awal |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | User aktif |
| POST | `/api/auth/forgot-password` | Kirim email reset |

### Data portofolio

| Method | Path | Fungsi |
|--------|------|--------|
| GET | `/api/portfolio` | Pencarian publik (`q`, `prodi`, `angkatan`, `skill`, `sort`, `page`, `limit`) |
| GET | `/api/portfolio/[id]` | Detail portofolio + status koneksi |
| GET/PUT | `/api/profile` | Profil sendiri / simpan profil (FormData) |
| GET/POST | `/api/project` | Daftar / tambah project |
| PUT/DELETE | `/api/project/[id]` | Ubah / hapus project |
| GET/POST | `/api/skill` | Daftar / tambah skill |
| PUT/DELETE | `/api/skill/[id]` | Ubah / hapus skill |
| GET/POST | `/api/certificate` | Daftar / tambah sertifikat |
| PUT/DELETE | `/api/certificate/[id]` | Ubah / hapus sertifikat |
| GET/POST | `/api/experience` | Daftar / tambah pengalaman |
| PUT/DELETE | `/api/experience/[id]` | Ubah / hapus pengalaman |
| GET | `/api/dashboard` | Ringkasan statistik |
| GET | `/api/cv` | Data CV dari portofolio |
| POST | `/api/contact` | Kirim pesan kontak (publik) |
| POST | `/api/upload/project` | Upload gambar project |

### Koneksi & notifikasi

| Method | Path | Fungsi |
|--------|------|--------|
| GET | `/api/connections` | Daftar koneksi + permintaan masuk/keluar |
| POST | `/api/connections` | Kirim permintaan (`receiverId`) |
| PATCH | `/api/connections/[id]` | `accept` / `reject` / `cancel` / `remove` |
| DELETE | `/api/connections/[id]` | Hapus koneksi |
| GET | `/api/notifications` | Daftar notifikasi + jumlah unread |
| POST | `/api/notifications` | Tandai semua dibaca |
| PATCH/DELETE | `/api/notifications/[id]` | Tandai satu / hapus |

### SKPI

| Method | Path | Fungsi |
|--------|------|--------|
| POST | `/api/skpi` | Ajukan SKPI |
| GET | `/api/skpi/user/[id]` | Detail SKPI (pemilik/admin) |
| GET | `/api/admin/skpi` | Semua pengajuan (admin) |
| GET/PUT | `/api/admin/skpi/[id]` | Detail / keputusan admin |

### Career Studio

| Method | Path | Fungsi |
|--------|------|--------|
| GET | `/api/resumes` | Daftar CV |
| POST | `/api/resumes` | Buat CV (kosong, `importPortfolio`, `duplicateOf`) |
| GET/PUT/DELETE | `/api/resumes/[id]` | Detail / simpan / hapus |

### Admin

| Method | Path | Fungsi |
|--------|------|--------|
| GET | `/api/admin/messages` | Inbox kontak |
| PATCH/DELETE | `/api/admin/messages/[id]` | Tandai dibaca / hapus |

## RLS & keamanan

- `is_admin()` dipakai di policy untuk akses admin.
- `is_public_user(id)` membatasi baca data portofolio user `Public`.
- `prevent_self_role_escalation` menolak perubahan `role` oleh non-admin.
- `request_connection` / `respond_connection` adalah SECURITY DEFINER sehingga
  notifikasi dapat dibuat tanpa memberi user izin insert langsung.
- Storage policy membatasi tulis pada folder `{user_id}/...` di setiap bucket.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dibaca di modul server.

## UI/UX

- Design token & utility di `app/globals.css` (`card`, `btn-*`, `input`,
  `textarea`, `badge-*`).
- Landing page baru + `PublicHeader`/`Footer`.
- Shell area login: `AppShell` (server) + `AppNav` (client) + `UserProvider`.
- Dashboard: ringkasan statistik, kelengkapan profil, notifikasi terbaru,
  aksi cepat, dan section CRUD.
- Pencarian portofolio dengan debounce, filter, dan load more.
- Career Studio: daftar CV, editor per bagian, preview live 5 template,
  ekspor PDF teks (ATS-friendly) via `lib/resume-pdf.ts`.

## Catatan operasional

- Tanpa environment Supabase, aplikasi tetap bisa di-build; halaman data akan
  menampilkan pesan/empty state dan auth tidak aktif.
- Halaman detail portofolio bersifat publik; tombol koneksi meminta login.
- Semua halaman berdata memakai `dynamic = "force-dynamic"`.
- Perintah verifikasi: `npx tsc --noEmit`, `npm run lint`, `npm run build`.

## Batasan yang diketahui

- Belum ada automated test (unit/e2e).
- Pencarian memakai `ilike`; untuk skala besar pertimbangkan full-text search
  atau `pg_trgm`.
- Notifikasi belum realtime (butuh refresh/navigasi); dapat ditingkatkan dengan
  Supabase Realtime.
- Email transaksional mengikuti kuota/default Supabase; konfigurasi SMTP
  produksi disarankan.
