# 06. Database Documentation

## 6.1 Informasi Database

| Item | Detail |
|------|--------|
| DBMS | MySQL |
| Nama Database | `portfolio_paramadina` |
| ORM | Prisma 6.15.0 |
| File Skema | `prisma/schema.prisma` |
| Koneksi | `DATABASE_URL` di `.env` |

## 6.2 Entity Relationship Diagram (ERD) — Mermaid

```mermaid
erDiagram
    user_pengguna ||--o{ profile : "has one"
    user_pengguna ||--o{ project : "has many"
    user_pengguna ||--o{ skill : "has many"
    user_pengguna ||--o{ certificate : "has many"
    user_pengguna ||--o{ experience : "has many"
    user_pengguna ||--o{ skpi : "has one"
    
    user_pengguna {
        int id PK
        varchar nama
        varchar nim UK
        varchar prodi
        int angkatan
        varchar email UK
        varchar password
        varchar visibility
        datetime createdAt
        datetime updatedAt
    }
    
    profile {
        int id PK
        int userId UK FK
        varchar foto
        text bio
        varchar alamat
        varchar no_hp
        datetime createdAt
        datetime updatedAt
    }
    
    project {
        int id PK
        int userId FK
        varchar title
        text description
        varchar github
        varchar demo
        varchar image
        varchar tech_stack
        varchar status
        datetime createdAt
    }

## 6.3 Dokumentasi Tabel per Tabel

### 6.3.1 `user_pengguna` — Tabel User Utama

**File:** `prisma/schema.prisma` (baris 10-33)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| nama | VarChar(100) | Not null | Nama lengkap mahasiswa |
| nim | VarChar(30) | Unique | NIM mahasiswa |
| prodi | VarChar(100) | Not null | Program studi |
| angkatan | Int | Not null | Tahun angkatan |
| email | VarChar(100) | Unique | Email untuk login |
| password | VarChar(255) | Not null | Password terhash bcrypt |
| visibility | VarChar(20) | Default "Public" | Visibilitas portfolio (Public/Private) |
| createdAt | DateTime | Default now() | Waktu pembuatan |
| updatedAt | DateTime | Auto update | Waktu pembaruan terakhir |

**Relasi:**
- `profile` (1:1) — via `userId`
- `project` (1:N) — via `userId`
- `skill` (1:N) — via `userId`
- `certificate` (1:N) — via `userId`
- `experience` (1:N) — via `userId`
- `skpi` (1:1) — via `userId`

**Digunakan oleh:** Semua API route yang membutuhkan identitas user, login, register, dashboard, profil, dan semua fitur kelola portofolio.

**Kebijakan keamanan:** Tidak ada RLS di level database. Akses data dikontrol di level API route.
    
    skill {
        int id PK
        int userId FK
        varchar category
        varchar nama_skill
        varchar level_skill
        datetime createdAt
    }

### 6.3.2 `profile` — Tabel Profil Tambahan

**File:** `prisma/schema.prisma` (baris 35-49)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| userId | Int | Unique, FK ke user_pengguna.id | Referensi ke user |
| foto | VarChar(255) | Nullable | Path foto profil |
| bio | Text | Nullable | Biografi |
| alamat | VarChar(255) | Nullable | Alamat |
| no_hp | VarChar(20) | Nullable | Nomor HP |
| createdAt | DateTime | Default now() | Waktu pembuatan |
| updatedAt | DateTime | Auto update | Waktu pembaruan terakhir |

**Relasi:**
- `user_pengguna` (N:1) — via `userId`, onDelete: Cascade

**Digunakan oleh:** `app/api/profile/route.ts`, `app/api/dashboard/route.ts`, `app/api/cv/route.ts`, `app/api/skpi/[id]/route.ts` (admin review), `app/api/portfolio/route.ts`.

---

### 6.3.3 `project` — Tabel Project

**File:** `prisma/schema.prisma` (baris 51-75)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| userId | Int | FK ke user_pengguna.id | Pemilik project |
| title | VarChar(150) | Not null | Judul project |
| description | Text | Nullable | Deskripsi project |
| github | VarChar(255) | Nullable | Link GitHub |
| demo | VarChar(255) | Nullable | Link demo live |
| image | VarChar(255) | Nullable | Path gambar project |
| tech_stack | VarChar(255) | Nullable | Stack teknologi (comma-separated) |
| status | VarChar(20) | Default "Progress" | Status: Progress / Selesai |
| createdAt | DateTime | Default now() | Waktu pembuatan |

**Index:** `@@index([userId])`

**Relasi:**
- `user_pengguna` (N:1) — via `userId`, onDelete: Cascade

**Digunakan oleh:** `app/api/project/route.ts`, `app/api/project/[id]/route.ts`, `app/api/cv/route.ts`, `app/api/dashboard/route.ts`.
    
    certificate {
        int id PK
        int userId FK

### 6.3.4 `skill` — Tabel Keterampilan

**File:** `prisma/schema.prisma` (baris 77-91)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| userId | Int | FK ke user_pengguna.id | Pemilik skill |
| category | VarChar(50) | Not null | Kategori (contoh: Frontend) |
| nama_skill | VarChar(100) | Not null | Nama skill (contoh: React) |
| level_skill | VarChar(50) | Nullable | Level: Beginner / Intermediate / Expert |
| createdAt | DateTime | Default now() | Waktu pembuatan |

**Index:** `@@index([userId])`

**Relasi:**
- `user_pengguna` (N:1) — via `userId`, onDelete: Cascade

**Digunakan oleh:** `app/api/skill/route.ts`, `app/api/skill/[id]/route.ts`, `app/api/cv/route.ts`, `app/api/dashboard/route.ts`.

---

### 6.3.5 `certificate` — Tabel Sertifikat

**File:** `prisma/schema.prisma` (baris 93-113)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| userId | Int | FK ke user_pengguna.id | Pemilik sertifikat |
| title | VarChar(150) | Not null | Judul sertifikat |
| issuer | VarChar(100) | Not null | Penerbit sertifikat |
| year | VarChar(10) | Not null | Tahun terbit |
| image | VarChar(255) | Nullable | Path gambar sertifikat |
| createdAt | DateTime | Default now() | Waktu pembuatan |
| updatedAt | DateTime | Auto update | Waktu pembaruan |

**Index:** `@@index([userId])`

**Relasi:**
- `user_pengguna` (N:1) — via `userId`, onDelete: Cascade

**Digunakan oleh:** `app/api/certificate/route.ts`, `app/api/certificate/[id]/route.ts`, `app/api/cv/route.ts`, `app/api/dashboard/route.ts`.

---

### 6.3.6 `experience` — Tabel Pengalaman

**File:** `prisma/schema.prisma` (baris 115-137)

### 6.3.7 `contact_message` — Tabel Pesan Kontak

**File:** `prisma/schema.prisma` (baris 145-154)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| name | VarChar(100) | Not null | Nama pengirim |
| email | VarChar(100) | Not null | Email pengirim |
| message | Text | Not null | Isi pesan |
| isRead | Boolean | Default false | Status sudah dibaca |
| createdAt | DateTime | Default now() | Waktu kirim |

**Tabel fisir:** `@@map("contact_message")`

**Digunakan oleh:** `app/api/contact/route.ts`, `app/api/admin/messages/route.ts`, `app/api/admin/messages/[id]/route.ts`.

---

### 6.3.8 `skpi` — Tabel Pengajuan SKPI

**File:** `prisma/schema.prisma` (baris 156-172)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| userId | Int | Unique, FK ke user_pengguna.id | Pemilik pengajuan |
| status | VarChar(20) | Default "MENUNGGU" | Menunggu / Disetujui / Ditolak |
| filePdf | VarChar(255) | Nullable | Path file PDF (belum digunakan aktif) |
| catatan | Text | Nullable | Catatan admin |
| createdAt | DateTime | Default now() | Waktu pengajuan |
| updatedAt | DateTime | Auto update | Waktu pembaruan |

**Relasi:**
- `user_pengguna` (N:1) — via `userId`, onDelete: Cascade

**Digunakan oleh:** `app/api/skpi/route.ts`, `app/api/admin/skpi/route.ts`, `app/api/admin/skpi/[id]/route.ts`.

| Kolom | Tipe | Constraint | Keterangan |

## 6.4 Relasi Antar Tabel (Ringkasan)

| Tabel Induk | Tabel Anak | Jenis Relasi | Kolom FK | On Delete |
|-------------|------------|--------------|----------|-----------|
| user_pengguna | profile | 1:1 | profile.userId | Cascade |
| user_pengguna | project | 1:N | project.userId | Cascade |
| user_pengguna | skill | 1:N | skill.userId | Cascade |
| user_pengguna | certificate | 1:N | certificate.userId | Cascade |
| user_pengguna | experience | 1:N | experience.userId | Cascade |
| user_pengguna | skpi | 1:1 | skpi.userId | Cascade |

## 6.5 Index Database

| Tabel | Index | Kolom | Jenis |
|-------|-------|-------|-------|
| user_pengguna | nim | nim | Unique |
| user_pengguna | email | email | Unique |
| project | project_userId_idx | userId | Index |
| skill | skill_userId_idx | userId | Index |
| certificate | certificate_userId_idx | userId | Index |
| experience | experience_userId_idx | userId | Index |
| skpi | skpi_userId_key | userId | Unique |

## 6.6 Catatan Penting

- Tidak ada trigger, stored procedure, view, atau enum di level database.
- Tidak ada Row Level Security (RLS) di database.
- Semua validasi bisnis dilakukan di level aplikasi (API route dan frontend).
- Field `filePdf` di tabel `skpi` ada dalam skema tetapi tidak digunakan secara aktif dalam generate PDF (SKPI di-generate dari preview HTML di client).
- Field `visibility` di tabel `user_pengguna` digunakan untuk mengontrol apakah portfolio Publik atau Private.
|-------|------|------------|------------|
| id | Int | PK, autoincrement | Primary key |
| userId | Int | FK ke user_pengguna.id | Pemilik experience |
| jabatan | VarChar(100) | Not null | Jabatan |
| organisasi | VarChar(150) | Not null | Organisasi / Perusahaan |
| description | Text | Nullable | Deskripsi pengalaman |
| startDate | Date | Not null | Tanggal mulai |
| endDate | Date | Nullable | Tanggal selesai |
| createdAt | DateTime | Default now() | Waktu pembuatan |
| updatedAt | DateTime | Auto update | Waktu pembaruan |

**Index:** `@@index([userId])`

**Relasi:**
- `user_pengguna` (N:1) — via `userId`, onDelete: Cascade

**Digunakan oleh:** `app/api/experience/route.ts`, `app/api/experience/[id]/route.ts`, `app/api/cv/route.ts`, `app/api/dashboard/route.ts`.
        varchar title
        varchar issuer
        varchar year
        varchar image
        datetime createdAt
        datetime updatedAt
    }
    
    experience {
        int id PK
        int userId FK
        varchar jabatan
        varchar organisasi
        text description
        date startDate
        date endDate
        datetime createdAt
        datetime updatedAt
    }
    
    contact_message {
        int id PK
        varchar name
        varchar email
        text message
        boolean isRead
        datetime createdAt
    }
    
    skpi {
        int id PK
        int userId UK FK
        varchar status
        varchar filePdf
        text catatan
        datetime createdAt
        datetime updatedAt
    }
```