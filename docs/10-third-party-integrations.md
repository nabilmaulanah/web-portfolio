# 10. Third-Party Integrations

## 10.1 Ringkasan Integrasi

Project Web Portfolio Paramadina tidak menggunakan banyak layanan pihak ketiga (third-party). Sebagian besar fitur dikembangkan secara internal dengan Next.js, Prisma, dan MySQL. Berikut adalah integrasi yang teridentifikasi:

| No | Layanan | Fungsi | Digunakan Di | Status |
|----|---------|--------|--------------|--------|
| 1 | html2canvas | Render HTML elemen ke canvas untuk generate PDF | `app/cv/page.tsx`, `app/skpi/page.tsx` | Aktif |
| 2 | jspdf | Membuat dokumen PDF dari canvas | `app/cv/page.tsx`, `app/skpi/page.tsx` | Aktif |
| 3 | lucide-react | Library ikon React untuk antarmuka | `components/PortfolioManager.tsx`, `components/DashboardNavbar.tsx` | Aktif |
| 4 | bcrypt | Hashing dan verifikasi password | `app/api/login/route.ts`, `app/api/register/route.ts` | Aktif |
| 5 | Prisma ORM | Koneksi dan query ke MySQL | Seluruh `app/api/*`, `lib/prisma.ts` | Aktif |
| 6 | MySQL | Database relasional | Semua data aplikasi | Aktif |
| 7 | Tailwind CSS v4 | Styling antarmuka pengguna | Seluruh komponen React | Aktif |
| 8 | next/font (Geist) | Font sistem untuk aplikasi | `app/layout.tsx`, `app/globals.css` | Aktif |

## 10.2 Detail Integrasi

### 10.2.1 html2canvas + jspdf

**Digunakan untuk:** Generate PDF dari halaman CV dan SKPI.

**Lokasi:**
- `app/cv/page.tsx` — Fungsi `downloadPDF()`
- `app/skpi/page.tsx` — Fungsi `downloadPDF()`

**Proses:**
1. Elemen HTML (CVPreview atau SKPIPreview) ditangkap menggunakan `html2canvas` dengan scale 2 dan background putih.
2. Canvas dikonversi ke data URL PNG.
3. Data PNG ditambahkan ke dokumen PDF menggunakan `jspdf` dengan ukuran kertas A4.
4. PDF diunduh dengan nama file `CV-{nama}.pdf` atau `SKPI-{nama}.pdf`.

**Konfigurasi:**
```typescript
const canvas = await html2canvas(element, {
  scale: 2,
  backgroundColor: "#ffffff",
  useCORS: true,
  logging: false
});
const pdf = new jsPDF("p", "mm", "a4");
pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
pdf.save(`CV-${nama}.pdf`);
```

**Keterbatasan:** Tidak ada integrasi dengan layanan cloud PDF (seperti CloudPDF, PDFShift, dll.). Semua proses dilakukan di sisi klien (browser).

### 10.2.2 lucide-react

**Digunakan untuk:** Ikon antarmuka pengguna.

**Lokasi:**
- `components/PortfolioManager.tsx` — FolderOpen, Code2, Award, Briefcase, FileText, FileCheck
- `components/DashboardNavbar.tsx` — Menu, X

**Ikon yang digunakan:**
- FolderOpen — Project
- Code2 — Skill
- Award — Certificate
- Briefcase — Experience
- FileText — Buat CV
- FileCheck — Generate SKPI
- Menu — Toggle menu mobile
- X — Tutup menu mobile

### 10.2.3 bcrypt

**Digunakan untuk:** Enkripsi dan verifikasi password.

**Lokasi:**
- `app/api/register/route.ts` — `bcrypt.hash(password, 10)` saat pendaftaran
- `app/api/login/route.ts` — `bcrypt.compare(password, user.password)` saat login

**Keterbatasan:** Salt rounds fixed at 10. Tidak ada konfigurasi untuk menyesuaikan cost factor.

### 10.2.4 Prisma ORM + MySQL

**Digunakan untuk:** Interaksi dengan database relasional.

**Lokasi:** `lib/prisma.ts` (singleton client), seluruh API route di `app/api/`.

**Konfigurasi:** `DATABASE_URL` di `.env`:
```
DATABASE_URL="mysql://root:@localhost:3306/portfolio_paramadina"
```

### 10.2.5 Tailwind CSS v4

**Digunakan untuk:** Styling antarmuka pengguna dengan pendekatan utility-first.

**Konfigurasi:** `postcss.config.mjs` menggunakan plugin `@tailwindcss/postcss`.

**Catatan:** Tidak ada file `tailwind.config.js` karena Tailwind v4 menggunakan konfigurasi melalui PostCSS dan CSS direktif (`@import "tailwindcss"` di `globals.css`).

### 10.2.6 next/font (Geist)

**Digunakan untuk:** Font sistem yang dioptimalkan oleh Next.js.

**Lokasi:** `app/layout.tsx` (Geist, Geist_Mono), `app/globals.css` (CSS variables).

## 10.3 Integrasi yang TIDAK Digunakan

Berikut adalah layanan yang umum digunakan dalam project serupa tetapi **tidak** terdeteksi dalam project ini:

| Layanan | Alasan Tidak Digunakan |
|---------|----------------------|
| NextAuth.js / Auth.js | Komentar di `login/page.tsx` menyebutkan "nanti kita upgrade ke Auth.js", tetapi belum diimplementasikan |
| Email service (SendGrid, Mailgun, etc.) | Tidak ada fitur pengiriman email (lupa password hanya UI) |
| Cloud storage (S3, Cloudinary, etc.) | Gambar disimpan di filesystem lokal `public/uploads/` |
| Payment gateway | Tidak ada fitur pembayaran |
| Maps / Geolocation | Tidak ada fitur peta atau lokasi |
| Notification service | Tidak ada notifikasi push atau email |
| Analytics | Tidak ada integrasi Google Analytics atau sejenisnya |
| CMS headless | Konten dikelola secara statis dalam komponen React |

## 10.4 Penanganan Error Integrasi

| Layanan | Penanganan Error |
|---------|-----------------|
| html2canvas + jspdf | Try-catch dengan alert "Gagal membuat PDF" |
| bcrypt | Try-catch dengan response 500 "Server Error" |
| Prisma/MySQL | Try-catch dengan response 500 di setiap API route |
| lucide-react | Tidak ada error handling (library ikon statis) |
| Tailwind CSS | Tidak ada error handling (build-time CSS) |

## 10.5 Rekomendasi Integrasi Untuk Produksi

1. **Cloud Storage:** Ganti penyimpanan file lokal (`public/uploads/`) dengan cloud storage (AWS S3, Cloudinary, atau Vercel Blob) untuk production karena filesystem serverless bersifat ephemeral.
2. **Email Service:** Integrasikan layanan email untuk fitur lupa password dan notifikasi.
3. **Authentication Provider:** Implementasikan NextAuth.js atau Auth.js untuk autentikasi yang lebih aman (saat ini hanya komentar rencana).
4. **Analytics:** Tambahkan Google Analytics atau Plausible untuk melacak penggunaan aplikasi.
5. **Error Monitoring:** Tambahkan Sentry atau sejenisnya untuk monitoring error production.