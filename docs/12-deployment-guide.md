# 12. Deployment Guide

## 12.1 Platform Hosting yang Direkomendasikan

Project ini direkomendasikan untuk di-deploy ke **Vercel** (platform bawaan Next.js), seperti yang disebutkan dalam `README.md`.

**Alternatif platform hosting yang kompatibel:**
- Netlify
- Railway
- Render
- AWS Amplify
- Docker (self-hosted)

## 12.2 Build Configuration

### Build Command
```bash
npm run build
```

### Start Command (Production)
```bash
npm start
```

### Konfigurasi Next.js
File `next.config.ts` kosong (tidak ada konfigurasi khusus). Untuk production, mungkin perlu menambahkan konfigurasi seperti:
- `images` domain untuk gambar eksternal
- `output` untuk standalone mode (jika menggunakan Docker)

## 12.3 Environment Production

Variabel lingkungan yang perlu diatur di platform hosting:

| Variabel | Contoh | Keterangan |
|----------|--------|------------|
| `DATABASE_URL` | `mysql://user:pass@host:port/db` | Koneksi ke database MySQL production |

**Catatan:** Pastikan database MySQL production dapat diakses dari environment hosting (Vercel, dll.).

## 12.4 Database Production

- Buat database MySQL di production (misalnya MySQL pada Railway, PlanetScale, AWS RDS, atau database bawaan hosting).
- Update `DATABASE_URL` di environment variabel hosting.
- Jalankan migrasi Prisma di production:
  ```bash
  npx prisma migrate deploy
  ```

## 12.5 Storage Production (Penting)

**Masalah:** Project ini menyimpan file upload (gambar profil, project, certificate) di `public/uploads/` pada filesystem server.

Dalam deployment serverless (Vercel, Netlify, dll.), filesystem bersifat **ephemeral** — file yang diunggah akan hilang setelah redeploy atau ketika container di-restart.

**Solusi untuk production:**
1. Gunakan cloud storage (AWS S3, Cloudinary, Vercel Blob, dll.)
2. Modifikasi API route upload (`app/api/upload/project/route.ts`, `app/api/profile/route.ts`, `app/api/certificate/route.ts`) untuk mengunggah ke cloud storage
3. Update URL gambar di database untuk merujuk ke cloud storage

## 12.6 Deployment Process (Vercel)

1. Push kode ke repository GitHub
2. Hubungkan repository dengan Vercel
3. Set environment variable `DATABASE_URL` di Vercel Dashboard
4. Deploy otomatis akan berjalan pada setiap push ke branch `main`
5. Pastikan database MySQL production dapat diakses dari serverless function Vercel

## 12.7 CI/CD

**Tidak ada file CI/CD** yang terdeteksi dalam project (tidak ada `.github/workflows/`, `.gitlab-ci.yml`, atau konfigurasi CI lainnya).

Deployment dilakukan secara manual atau melalui integrasi GitHub dengan Vercel.

## 12.8 Logging dan Monitoring

**Tidak ada sistem logging atau monitoring** yang terimplementasi dalam project.

**Rekomendasi untuk production:**
- Tambahkan logging server-side (Winston, Pino, atau console dengan transport)
- Integrasikan error monitoring (Sentry, LogRocket, dll.)
- Tambahkan monitoring uptime (UptimeRobot, Pingdom, dll.)

## 12.9 Backup dan Recovery

**Tidak ada strategi backup** yang terdokumentasi dalam project.

**Rekomendasi:**
- Backup rutin database MySQL production
- Backup file upload jika menggunakan cloud storage (fitur bawaan penyedia cloud)
- Dokumenkan prosedur restore database

## 12.10 Potensi Masalah saat Deployment

| Masalah | Deskripsi | Solusi |
|---------|-----------|--------|
| File upload hilang | Filesystem serverless bersifat ephemeral | Gunakan cloud storage |
| Database tidak terhubung | `DATABASE_URL` tidak diatur di hosting | Set environment variable di platform hosting |
| Autentikasi tidak aman | Hanya menggunakan `localStorage` | Implementasi JWT atau NextAuth.js |
| Tidak ada HTTPS | Bergantung pada konfigurasi hosting | Aktifkan SSL/TLS di platform hosting |