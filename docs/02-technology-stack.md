# 02. Technology Stack

Berikut adalah daftar lengkap teknologi yang terdeteksi dalam project ini, berdasarkan `package.json`, konfigurasi, dan source code.

## 2.1 Ringkasan Stack

| Kategori | Teknologi | Versi | Fungsi |
|----------|-----------|-------|--------|
| Frontend Framework | Next.js | 16.2.9 | Framework React untuk App Router, API routes, dan rendering |
| UI Library | React | 19.2.4 | Library antarmuka pengguna |
| Bahasa Pemrograman | TypeScript | 5.x | Bahasa dengan tipe statis |
| Styling | Tailwind CSS | 4.x | CSS framework utility-first |
| ORM / Database | Prisma | 6.15.0 | Object-relational mapping untuk MySQL |
| Database Client | @prisma/client | 6.15.0 | Klien Prisma untuk query database |
| DBMS | MySQL | — | Database relasional |
| Enkripsi Password | bcrypt | 6.0.0 | Hashing password |
| Ikon | lucide-react | 1.23.0 | Library ikon React |
| Generate PDF | html2canvas | 1.4.1 | Render HTML ke canvas untuk PDF |
| Generate PDF | jspdf | 4.2.1 | Buat dokumen PDF dari canvas |
| Font | Geist / Geist Mono | — | Font bawaan Next.js (next/font) |
| Linting | ESLint | 9.x | Pemeriksa kode |
| ESLint Config | eslint-config-next | 16.2.9 | Konfigurasi ESLint untuk Next.js |
| PostCSS | @tailwindcss/postcss | ^4 | Plugin PostCSS untuk Tailwind v4 |

## 2.2 Detail Teknologi

### Next.js 16.2.9
- **Fungsi:** Framework utama yang menangani routing (App Router), API Route Handlers, server-side rendering, dan optimasi aset.
- **Digunakan di:** Seluruh direktori `app/`, `next.config.ts`, `postcss.config.mjs`.
- **Catatan:** AGENTS.md memperingatkan bahwa versi Next.js ini memiliki breaking changes terhadap API dan konvensi.

### React 19.2.4
- **Fungsi:** Library antarmuka pengguna untuk komponen frontend.
- **Digunakan di:** Seluruh file `.tsx` di `components/` dan `app/`.
- **Catatan:** Beberapa komponen menggunakan `"use client"` untuk interaktivitas (state, event handler).

### TypeScript 5.x
- **Fungsi:** Menambahkan tipe statis pada JavaScript.
- **Digunakan di:** `tsconfig.json`, seluruh file `.ts` dan `.tsx`.
- **Konfigurasi:** `strict: true`, `noEmit: true`, path alias `@/*` mengarah ke root project.

### Prisma 6.15.0 + MySQL
- **Fungsi:** ORM untuk berkomunikasi dengan database MySQL.
- **Digunakan di:** `prisma/schema.prisma`, `lib/prisma.ts`, semua API route di `app/api/`.
- **Database:** MySQL, nama database `portfolio_paramadina`.
- **Koneksi:** Dinyatakan di `.env` melalui `DATABASE_URL`.

### Tailwind CSS v4
- **Fungsi:** Styling utility-first untuk antarmuka pengguna.
- **Digunakan di:** `globals.css`, semua komponen React.
- **Konfigurasi:** `postcss.config.mjs` menggunakan plugin `@tailwindcss/postcss`.

### bcrypt 6.0.0
- **Fungsi:** Hashing password sebelum disimpan ke database.
- **Digunakan di:** `app/api/login/route.ts` (verifikasi), `app/api/register/route.ts` (hashing saat pendaftaran).

### html2canvas + jspdf
- **Fungsi:** Mengonversi halaman CV dan SKPI ke dalam format PDF yang dapat diunduh.
- **Digunakan di:** `app/cv/page.tsx`, `app/skpi/page.tsx`.

### lucide-react 1.23.0
- **Fungsi:** Ikon untuk antarmuka (FolderOpen, Code2, Award, Briefcase, FileText, FileCheck, Menu, X, dll.).
- **Digunakan di:** `components/PortfolioManager.tsx`, `components/DashboardNavbar.tsx`.

## 2.3 Hubungan Antar Teknologi

```
Browser (Client)
   ↓ HTTP/HTML
Next.js (App Router + API Routes)
   ↓ Prisma Client (SQL)
MySQL Database
   ↓ File System (fs)
Public/uploads/ (gambar profil, project, certificate)
```

- Next.js berfungsi sebagai frontend dan backend sekaligus (full-stack dalam satu aplikasi).
- API Route Handlers berkomunikasi dengan MySQL melalui Prisma Client.
- File gambar disimpan langsung di filesystem server melalui Node.js `fs` (tidak menggunakan cloud storage).

## 2.4 Tools Pengembangan

| Tool | Fungsi |
|------|--------|
| npm | Package manager |
| ESLint | Linting kode |
| TypeScript Compiler | Type checking (tidak emit file) |
| Prisma CLI | Migration dan generate client |

## 2.5 Deployment

| Platform | Status |
|----------|--------|
| Vercel | Direkomensikan dalam README, belum dikonfigurasi secara eksplisit dalam project |

## 2.6 Catatan Penting

- Tailwind v4 menggunakan konfigurasi melalui PostCSS (`postcss.config.mjs`) dan tidak terdapat file `tailwind.config.js`.
- `next.config.ts` kosong (hanya eksport default objek kosong), artinya tidak ada konfigurasi khusus Next.js saat ini.
- `.env` hanya berisi `DATABASE_URL`. Tidak ada variabel untuk secret, API key, atau konfigurasi tambahan.