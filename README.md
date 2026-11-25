# Web Portfolio Paramadina

Platform portofolio digital + Career Studio untuk mahasiswa Universitas
Paramadina. Dibangun dengan Next.js 16 (App Router), React 19, Tailwind CSS v4,
dan Supabase (PostgreSQL, Auth, Storage, Row Level Security).

## Fitur

- **Portofolio publik** — profil, bio, project, skill, sertifikat, pengalaman.
- **Pencarian mahasiswa** — cari nama/NIM/prodi/skill, filter prodi & angkatan,
  urutkan, pagination.
- **Koneksi mutual** — kirim/terima/tolak/batalkan koneksi dengan notifikasi.
- **Notifikasi** — aktivitas koneksi & SKPI, tandai dibaca, hapus.
- **Career Studio (CV Builder)** — 5 template ATS-friendly, impor otomatis dari
  portofolio, editor lengkap, duplikat, CV utama, ekspor PDF berbasis teks.
- **SKPI** — pengajuan, pemantauan status, preview dan unduh PDF.
- **Admin** — inbox pesan kontak dan review keputusan SKPI.
- **Auth** — register, login, lupa/reset password (Supabase Auth), proteksi
  route berbasis sesi di `proxy.ts`.

## Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | Next.js 16.2 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS v4, lucide-react |
| Backend | Next.js Route Handlers |
| Database/Auth/Storage | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) |
| PDF | jsPDF (+ html2canvas hanya untuk SKPI) |

## Setup

### 1. Prasyarat

- Node.js 20+
- Project Supabase (gratis cukup)

### 2. Install dependency

```bash
npm install
```

### 3. Konfigurasi environment

Salin `.env.example` menjadi `.env`, lalu isi dari
**Supabase Dashboard → Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   # server-only
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> `SUPABASE_SERVICE_ROLE_KEY` tidak boleh diberi prefix `NEXT_PUBLIC_` dan tidak
> boleh dipakai di komponen client.

### 4. Jalankan migrasi database

Buka **SQL Editor** di Supabase, lalu jalankan file berikut **berurutan**:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_relationships_and_indexes.sql`
3. `supabase/migrations/003_rls_policies.sql`
4. `supabase/migrations/004_storage_policies.sql`
5. `supabase/migrations/005_social_connections.sql`
6. `supabase/migrations/006_ats_resumes.sql`
7. `supabase/migrations/007_connection_functions.sql`

Migrasi membuat tabel, index, trigger, RLS, bucket storage
(`profile-images`, `project-images`, `certificate-images`), serta RPC koneksi.

### 5. Konfigurasi Auth

Di **Authentication → URL Configuration**:

- **Site URL**: `http://localhost:3000` (ganti dengan domain produksi)
- **Redirect URLs**: tambahkan `http://localhost:3000/auth/callback` dan
  `https://<domain-produksi>/auth/callback`

Registrasi membuat baris `user_pengguna` otomatis lewat trigger
`handle_new_user`.

### 6. Membuat admin

Daftar akun lewat `/register`, lalu ubah role lewat SQL Editor:

```sql
update public.user_pengguna set role = 'admin' where email = 'admin@contoh.ac.id';
```

Trigger `prevent_self_role_escalation` mencegah user menaikkan role sendiri
lewat API.

### 7. Jalankan

```bash
npm run dev
```

Buka http://localhost:3000.

## Script

```bash
npm run dev      # development
npm run build    # production build
npm run start    # jalankan hasil build
npm run lint     # ESLint
npx tsc --noEmit # typecheck
```

## Struktur singkat

```
app/                    Halaman App Router + route handler API
  api/                  REST endpoints (session-based, RLS-aware)
  (auth pages)          login, register, forgot/reset password
  dashboard/            ringkasan + CRUD portofolio
  portfolio/            pencarian & detail portofolio publik
  connections/          koneksi mutual
  notifications/        notifikasi
  cv-builder/           Career Studio
  profile/              pengaturan profil
  skpi/                 pengajuan & preview SKPI
  admin/                inbox & review SKPI
components/             UI, section, modal, preview CV/SKPI
lib/                    Supabase client/server/admin, auth, types, resume, PDF
supabase/migrations/    Skema + RLS + RPC (sumber kebenaran database)
proxy.ts                Proteksi route Next.js 16
docs/                   Dokumentasi teknis
```

## Keamanan

- Semua tabel memakai **Row Level Security**; akses lintas user dibatasi policy.
- `user_pengguna.id` = `auth.users.id`; password hanya dikelola Supabase Auth.
- Operasi koneksi/notifikasi memakai **SECURITY DEFINER RPC** sehingga user tidak
  perlu akses tulis langsung ke tabel notifikasi.
- Service role hanya dipakai di server (`lib/supabase/admin.ts`).
- Portofolio `Private` hanya dapat dilihat pemilik dan admin.

## Dokumentasi

Lihat `docs/README.md`. Untuk arsitektur terbaru pasca-migrasi Supabase, baca
`docs/16-supabase-migration.md`.

## Lisensi

Proyek internal Universitas Paramadina.
