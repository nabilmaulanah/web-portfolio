# 03. Project Structure

Struktur folder dan file project `web-portofolio-paramadina` berdasarkan pemeriksaan langsung terhadap workspace.

## 3.1 Struktur Folder Root

```
web-portofolio-paramadina/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── favicon.ico
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── forgot-password/page.tsx
│   ├── dashboard/page.tsx
│   ├── cv/page.tsx
│   ├── skpi/page.tsx
│   ├── portfolio/page.tsx
│   ├── admin/
│   │   ├── messages/page.tsx
│   │   └── skpi/
│   │       ├── page.tsx
│   │       └── [id]/page.tsx
│   └── api/
│       ├── login/route.ts
│       ├── register/route.ts
│       ├── contact/route.ts
│       ├── dashboard/route.ts
│       ├── profile/route.ts
│       ├── project/route.ts
│       ├── project/[id]/route.ts
│       ├── skill/route.ts
│       ├── skill/[id]/route.ts
│       ├── experience/route.ts
│       ├── experience/[id]/route.ts
│       ├── certificate/route.ts
│       ├── certificate/[id]/route.ts
│       ├── cv/route.ts
│       ├── upload/project/route.ts
│       ├── portfolio/route.ts
│       ├── skpi/route.ts
│       └── admin/
│           ├── messages/route.ts
│           ├── messages/[id]/route.ts
│           ├── skpi/route.ts
│           └── skpi/[id]/route.ts
├── components/
│   ├── Navbar.tsx
│   ├── Hero.tsx
│   ├── About.tsx
│   ├── Feature.tsx
│   ├── Footer.tsx
│   ├── DashboardNavbar.tsx
│   ├── DashboardHero.tsx
│   ├── PortfolioManager.tsx
│   ├── ProjectSection.tsx
│   ├── SkillSection.tsx
│   ├── CertificateSection.tsx
│   ├── ExperienceSection.tsx
│   ├── CVPreview.tsx
│   ├── SKPIPreview.tsx
│   ├── MessageTable.tsx
│   ├── AddProjectModal.tsx
│   ├── EditProjectModal.tsx
│   ├── AddSkillModal.tsx
│   ├── EditSkillModal.tsx
│   ├── AddExperienceModal.tsx
│   ├── EditExperienceModal.tsx
│   ├── AddCertificateModal.tsx
│   └── EditCertificateModal.tsx
├── lib/
│   └── prisma.ts
├── prisma/
│   └── schema.prisma
├── public/
│   ├── uploads/
│   │   ├── profile/
│   │   ├── project/
│   │   └── certificate/
│   ├── me.jpeg
│   ├── upm logo.jpg
│   ├── file.svg
│   ├── globe.svg
│   └── vercel.svg
├── .env
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── package.json
├── package-lock.json
├── README.md
├── next-env.d.ts
└── eslint.config.mjs
```


## 3.4 File Penting dan Tanggung Jawab

### Root Layout
| File | Tanggung Jawab |
|------|----------------|
| `app/layout.tsx` | Root layout aplikasi. Font Geist, metadata, wrapper `<html>`/`<body>`. |

### Halaman Publik
| File | Tanggung Jawab |
|------|----------------|
| `app/page.tsx` | Landing page: Navbar, Hero, About, Feature, Footer. |
| `app/login/page.tsx` | Halaman login. Simpan user ke `localStorage` setelah login. |
| `app/register/page.tsx` | Halaman registrasi. Validasi konfirmasi password di frontend. |
| `app/forgot-password/page.tsx` | Halaman lupa password (UI saja, tidak ada backend). |
| `app/portfolio/page.tsx` | Daftar portfolio mahasiswa publik. |

### Halaman Terautentikasi (Mahasiswa)
| File | Tanggung Jawab |
|------|----------------|
| `app/dashboard/page.tsx` | Dashboard utama (Navbar, Hero, ProjectSection, SkillSection, CertificateSection, ExperienceSection, PortfolioManager). |
| `app/cv/page.tsx` | Pembuatan CV. Data dari `/api/cv`, preview CVPreview, unduh PDF via html2canvas+jspdf. |
| `app/skpi/page.tsx` | Pengajuan SKPI. Status (Menunggu/Disetujui/Ditolak), formulir ajukan, unduh PDF. |

### Halaman Admin
| File | Tanggung Jawab |
|------|----------------|
| `app/admin/messages/page.tsx` | Inbox pesan kontak. Statistik, pencarian, tabel pesan. |
| `app/admin/skpi/page.tsx` | Daftar semua pengajuan SKPI dengan status dan tombol review. |
| `app/admin/skpi/[id]/page.tsx` | Review SKPI individu. Detail mahasiswa, project, skill, certificate, experience, formulir keputusan admin. |

### API Route Handlers
| File | Method | Fungsi |
|------|--------|--------|
| `app/api/login/route.ts` | POST | Verifikasi email/password (bcrypt), kembalikan data user. |
| `app/api/register/route.ts` | POST | Buat user baru, hash password, cek email duplikat. |
| `app/api/contact/route.ts` | POST | Simpan pesan kontak ke tabel `contact_message`. |
| `app/api/dashboard/route.ts` | GET | Ambil data user dengan profil dan _count. |
| `app/api/profile/route.ts` | GET/POST/PUT | Ambil dan simpan profil (bio, alamat, no_hp, foto, visibility). |
| `app/api/project/route.ts` | GET/POST | List dan buat project milik user. |
| `app/api/project/[id]/route.ts` | PUT/DELETE | Update dan hapus project by ID. |
| `app/api/skill/route.ts` | GET/POST | List dan buat skill milik user. |
| `app/api/skill/[id]/route.ts` | PUT/DELETE | Update dan hapus skill by ID. |
| `app/api/experience/route.ts` | GET/POST | List dan buat experience milik user. |
| `app/api/experience/[id]/route.ts` | PUT/DELETE | Update dan hapus experience by ID. |
| `app/api/certificate/route.ts` | GET/POST | List dan buat certificate (dengan upload gambar). |
| `app/api/certificate/[id]/route.ts` | PUT/DELETE | Update dan hapus certificate by ID. |
| `app/api/cv/route.ts` | GET | Ambil data lengkap untuk CV. |
| `app/api/upload/project/route.ts` | POST | Unggah gambar project ke `public/uploads/project/`. |
| `app/api/portfolio/route.ts` | GET | Daftar semua user dengan profil (untuk halaman publik). |
| `app/api/skpi/route.ts` | POST | Ajukan SKPI (status default "Menunggu"). |
| `app/api/admin/messages/route.ts` | GET | Daftar semua pesan kontak untuk admin. |
| `app/api/admin/messages/[id]/route.ts` | GET/PATCH/DELETE | Detail, tandai dibaca, hapus pesan by ID. |
| `app/api/admin/skpi/route.ts` | GET | Daftar semua pengajuan SKPI untuk admin. |
| `app/api/admin/skpi/[id]/route.ts` | GET/PUT | Detail dan update keputusan SKPI (status + catatan). |

### Komponen Utama
| File | Fungsi |
|------|--------|
| `Navbar.tsx` | Navigasi landing page (Home, About, Feature, Contact, Login). |
| `Hero.tsx` | Seksi hero landing page dengan CTA. |
| `About.tsx` | Seksi tentang platform. |
| `Feature.tsx` | 6 fitur utama (Project, Skill, Certificate, Experience, CV, SKPI). |
| `Footer.tsx` | Footer dengan form kontak dan informasi. |
| `DashboardNavbar.tsx` | Navbar dashboard dengan menu dan logout. |
| `DashboardHero.tsx` | Hero dashboard: info user, statistik, tombol aksi. |
| `PortfolioManager.tsx` | Grid pintas ke fitur kelola portofolio. |
| `ProjectSection.tsx` | CRUD project dengan modal Add/Edit. |
| `SkillSection.tsx` | CRUD skill dengan modal Add/Edit. |
| `CertificateSection.tsx` | CRUD certificate dengan modal Add/Edit. |
| `ExperienceSection.tsx` | CRUD experience dengan modal Add/Edit. |
| `CVPreview.tsx` | Preview CV untuk cetak PDF. |
| `SKPIPreview.tsx` | Preview SKPI (surat resmi) untuk cetak PDF. |
| `MessageTable.tsx` | Tabel pesan kontak untuk admin (tandai dibaca/hapus). |
| `Add/Edit*Modal.tsx` | Modal form untuk menambah/mengedit data (project, skill, experience, certificate). |

### File Database
| File | Fungsi |
|------|--------|
| `prisma/schema.prisma` | Definisi semua model database dan relasi. |
| `lib/prisma.ts` | Singleton instance PrismaClient untuk menghindari banyak koneksi di development. |

## 3.2 Fungsi Setiap Folder

| Folder | Fungsi |
|--------|--------|
| `app/` | Routing utama Next.js App Router. Berisi halaman (page.tsx) dan API routes (route.ts). |
| `app/api/` | Semua endpoint REST yang diakses oleh frontend melalui `fetch()`. |
| `components/` | Komponen React yang digunakan kembali di seluruh halaman. |
| `lib/` | Utilitas dan helper (saat ini hanya Prisma client singleton). |
| `prisma/` | Skema database (schema.prisma) yang mendefinisikan model ORM. |
| `public/` | Aset statis yang dapat diakses langsung (gambar, upload, icon). |
| `public/uploads/` | Tempat penyimpanan file yang diunggah (profil, project, certificate). |

## 3.3 File Konfigurasi

| File | Fungsi |
|------|--------|
| `package.json` | Definisi dependensi dan script npm (`dev`, `build`, `start`, `lint`). |
| `tsconfig.json` | Konfigurasi TypeScript (strict mode, path alias `@/*`). |
| `next.config.ts` | Konfigurasi Next.js (kosong, tidak ada opsi khusus). |
| `postcss.config.mjs` | Konfigurasi PostCSS dengan plugin `@tailwindcss/postcss` untuk Tailwind v4. |
| `eslint.config.mjs` | Konfigurasi ESLint dengan aturan Next.js (core-web-vitals, typescript). |
| `.gitignore` | Daftar file/folder yang diabaikan Git (node_modules, .env, .next, dll.). |
| `.env` | Variabel lingkungan (hanya `DATABASE_URL`). |
