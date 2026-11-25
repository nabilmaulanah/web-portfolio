# 15. Developer Maintenance Guide

## 15.1 Cara Menambahkan Halaman Baru

1. Buat folder baru di `app/[nama-halaman]/`.
2. Buat file `page.tsx` di dalam folder tersebut.
3. Export default React component dari `page.tsx`.
4. Halaman akan otomatis tersedia di URL `/nama-halaman` (Next.js App Router).
5. Jika halaman membutuhkan interaksi klien, tambahkan `"use client"` di bagian atas file.

**Contoh struktur:**
```
app/
  └── halaman-baru/
      └── page.tsx
```

## 15.2 Cara Menambahkan Fitur Baru

1. Buat komponen di `components/` (gunakan prefix huruf besar, contoh: `FiturBaru.tsx`).
2. Buat API route di `app/api/fitur-baru/route.ts` jika perlu menyimpan data ke database.
3. Impor komponen ke halaman yang sesuai dan render.
4. Jika fitur melibatkan data baru, tambahkan model di `prisma/schema.prisma` dan jalankan `npx prisma migrate dev`.

## 15.3 Cara Membuat Komponen

1. Buat file `.tsx` di direktori `components/`.
2. Gunakan PascalCase untuk nama file (contoh: `NamaKomponen.tsx`).
3. Jika komponen memerlukan state atau event handler, tambahkan `"use client"` di baris pertama.
4. Export default komponen.
5. Gunakan path alias `@/components/NamaKomponen` untuk impor di halaman lain.

**Contoh:**
```tsx
"use client";

import { useState } from "react";

export default function NamaKomponen() {
  const [value, setValue] = useState("");
  return <div>{value}</div>;
}
```

## 15.4 Cara Membuat API Route

1. Buat folder di `app/api/[nama-endpoint]/`.
2. Buat file `route.ts` di dalam folder.
3. Export fungsi handler untuk method HTTP yang diinginkan (`GET`, `POST`, `PUT`, `DELETE`, `PATCH`).

## 15.7 Cara Mengintegrasikan Layanan Eksternal

1. Instal package melalui npm:
   ```bash
   npm install nama-package
   ```
2. Tambahkan variabel lingkungan di `.env` (jika diperlukan API key).
3. Buat utility/helper di `lib/` untuk mengelola layanan tersebut.
4. Impor utility di komponen atau API route yang membutuhkan.
5. Jangan men-commit API key asli ke repository — gunakan `.env` dan pastikan file tersebut di `.gitignore`.

## 15.8 Cara Mengelola Autentikasi

**Pendekatan saat ini:**
- Data user disimpan di `localStorage` dengan kunci `"user"`.
- Login: `localStorage.setItem("user", JSON.stringify(data.user))`.
- Logout: `localStorage.removeItem("user")` lalu redirect ke `/`.
- Pembacaan user: `JSON.parse(localStorage.getItem("user") || "{}")`.

**Rekomendasi untuk development selanjutnya:**
1. Implementasikan NextAuth.js atau Auth.js untuk autentikasi yang aman.
2. Tambahkan middleware Next.js (`middleware.ts`) untuk proteksi route.
3. Ganti verifikasi `userId` di API route dengan verifikasi token dari session yang valid.
4. Tambahkan role-based access control untuk halaman admin.

## 15.9 Konvensi Penamaan

| Item | Konvensi | Contoh |
|------|----------|--------|
| File komponen | PascalCase | `ProjectSection.tsx`, `Navbar.tsx` |
| File API route | `route.ts` (semua route handler) | `app/api/project/route.ts` |
| Folder halaman | kebab-case | `app/login/`, `app/dashboard/` |
| Variabel JavaScript | camelCase | `userId`, `techStack`, `isRead` |
| Komponen React | PascalCase | `export default function ProjectSection()` |
| Fungsi handler | camelCase | `handleSubmit`, `loadProjects`, `deleteProject` |

## 15.10 Struktur Kode yang Harus Dipertahankan

1. **Path alias `@/*`** — Gunakan `@/components/Nama`, `@/lib/prisma` untuk impor.
2. **Singleton Prisma Client** — Selalu impor `prisma` dari `@/lib/prisma` (tidak membuat instance baru di setiap file).
3. **API Route Handler** — Setiap endpoint ada di folder sendiri dengan file `route.ts`.
4. **Komponen Client** — Tambahkan `"use client"` untuk komponen yang menggunakan state, event handler, atau browser API.
5. **File upload** — Gunakan `FormData` dan simpan file di `public/uploads/[kategori]/`.

## 15.11 Bagian yang Berisiko Jika Diubah

| Bagian | Risiko | Keterangan |
|--------|--------|------------|
| `prisma/schema.prisma` | Tinggi | Perubahan skema dapat merusak data yang ada; perlu migrasi yang tepat |
| `lib/prisma.ts` | Tinggi | Digunakan oleh semua API route; perubahan dapat memengaruhi seluruh aplikasi |
| `app/layout.tsx` | Tinggi | Root layout yang menyediakan font dan metadata untuk seluruh aplikasi |
| `app/api/login/route.ts` | Tinggi | Mengubah alur autentikasi dapat memengaruhi semua fitur yang memerlukan login |
| `app/api/register/route.ts` | Tinggi | Mengubah alur pendaftaran dapat memengaruhi semua user baru |
| File upload (`public/uploads/`) | Medium | Perubahan lokasi penyimpanan dapat menyebabkan gambar hilang |
| `localStorage` key `"user"` | Medium | Mengubah kunci dapat menyebabkan semua user terpaksa login ulang |

## 15.12 Troubleshooting Umum

| Masalah | Penyebab Kemungkinan | Solusi |
|---------|---------------------|--------|
| Halaman tidak dapat diakses (404) | File `page.tsx` tidak ada di folder yang sesuai | Buat `page.tsx` di folder halaman |
| Error "Cannot find module '@/components/...'" | Path alias tidak dikonfigurasi dengan benar | Periksa `tsconfig.json` path alias |
| Error database connection | `DATABASE_URL` tidak benar atau MySQL tidak berjalan | Periksa `.env` dan nyalakan MySQL |
| Gambar tidak muncul | Path gambar salah atau file tidak ada di `public/uploads/` | Periksa path file dan pastikan file diunggah |
| Data user hilang setelah refresh | `localStorage` dikosongkan atau browser dalam mode private | Pastikan user login dan localStorage tidak dihapus |
| Build gagal | Error TypeScript atau ESLint | Jalankan `npm run lint` dan perbaiki error yang ditemukan |
4. Impor `prisma` dari `@/lib/prisma` untuk akses database.
5. Gunakan `NextResponse.json()` atau `Response.json()` untuk mengembalikan response.

**Contoh:**
```typescript
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = Number(searchParams.get("userId"));
  
  const data = await prisma.contoh.findMany({ where: { userId } });
  
  return NextResponse.json(data);
}
```

## 15.5 Cara Menambahkan Tabel Database

1. Buka file `prisma/schema.prisma`.
2. Tambahkan model baru dengan field-field yang diperlukan.
3. Definisikan relasi dengan model lain jika diperlukan (gunakan `@relation`).
4. Jalankan migrasi:
   ```bash
   npx prisma migrate dev --name nama_migrasi
   ```
5. Generate client Prisma:
   ```bash
   npx prisma generate
   ```

**Contoh model baru:**
```prisma
model ContohBaru {
  id    Int @id @default(autoincrement())
  judul String
  userId Int
  user_pengguna user_pengguna @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId])
}
```

## 15.6 Cara Membuat Migration

```bash
# Buat migrasi baru
npx prisma migrate dev --name deskripsi_migrasi

# Generate Prisma Client setelah perubahan skema
npx prisma generate

# Lihat studio Prisma (GUI untuk database)
npx prisma studio
```

**Catatan:** Jangan mengedit file migrasi secara manual setelah dibuat. Buat migrasi baru untuk perubahan tambahan.
