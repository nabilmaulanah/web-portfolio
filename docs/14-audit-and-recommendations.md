# 14. Audit and Recommendations

## 14.1 Fitur yang Sudah Selesai

| Fitur | Lokasi | Status |
|-------|--------|--------|
| Landing page (Hero, About, Feature, Footer) | `app/page.tsx`, `components/` | Selesai |
| Registrasi | `app/register/page.tsx`, `app/api/register/route.ts` | Selesai |
| Login | `app/login/page.tsx`, `app/api/login/route.ts` | Selesai |
| Dashboard | `app/dashboard/page.tsx`, komponen terkait | Selesai |
| Kelola Project (CRUD) | `components/ProjectSection.tsx`, `app/api/project/` | Selesai |
| Kelola Skill (CRUD) | `components/SkillSection.tsx`, `app/api/skill/` | Selesai |
| Kelola Certificate (CRUD) | `components/CertificateSection.tsx`, `app/api/certificate/` | Selesai |
| Kelola Experience (CRUD) | `components/ExperienceSection.tsx`, `app/api/experience/` | Selesai |
| CV Generator (PDF) | `app/cv/page.tsx`, `components/CVPreview.tsx`, `app/api/cv/route.ts` | Selesai |
| Pengajuan SKPI | `app/skpi/page.tsx`, `app/api/skpi/route.ts` | Selesai |
| Portfolio Publik | `app/portfolio/page.tsx`, `app/api/portfolio/route.ts` | Selesai |
| Form Kontak | `components/Footer.tsx`, `app/api/contact/route.ts` | Selesai |
| Admin: Inbox Pesan | `app/admin/messages/`, `app/api/admin/messages/` | Selesai |
| Admin: Review SKPI | `app/admin/skpi/`, `app/api/admin/skpi/` | Selesai |
| Upload gambar project | `app/api/upload/project/route.ts` | Selesai |
| Manajemen profil (foto, bio, visibility) | `app/api/profile/route.ts` | Selesai |


## 14.2 Fitur yang Belum Selesai atau Tidak Terhubung

| Fitur | Masalah | Lokasi | Status |
|-------|---------|--------|--------|
| Lupa Password | Hanya halaman UI, tidak ada backend untuk mengirim email reset | `app/forgot-password/page.tsx` | Belum selesai |
| Edit Profil dari Dashboard | Tautan ke `/dashboard/edit-profile` disebutkan di `DashboardHero.tsx`, tetapi halaman tidak ditemukan | `components/DashboardHero.tsx` | Tidak terhubung |
| Endpoint `/api/skpi/user/[id]` | Direferensikan di `app/skpi/page.tsx`, tetapi file fisik tidak ditemukan | `app/skpi/page.tsx` | Tidak terhubung |
| `ExperienceModal.tsx` | Diimpor di `ExperienceSection.tsx`, tetapi file tidak ada | `components/ExperienceSection.tsx` | File tidak ada |
| Role-based access control (Admin) | Tidak ada verifikasi apakah user adalah admin | `app/admin/` | Belum ada |
| Protected routes | Tidak ada middleware proteksi route | Seluruh `app/` | Belum ada |
| Session server-side | Hanya menggunakan `localStorage` | `app/login/page.tsx` | Belum ada |

## 14.3 Kode Duplikat

Beberapa pola kode yang berulang di seluruh komponen:

1. **Pembacaan user dari `localStorage`** — terdapat di banyak komponen (`ProjectSection`, `SkillSection`, `ExperienceSection`, `CertificateSection`, `CVPreview`, `SKPIPreview`, `AddProjectModal`, `AddSkillModal`, `AddExperienceModal`, `AddCertificateModal`, `DashboardNavbar`, `DashboardHero`).
2. **Modal Add/Edit** — masing-masing memiliki struktur yang sangat serupa dengan perbedaan hanya pada field.
3. **API Route Handler** — banyak endpoint memiliki struktur try-catch yang identik dengan response error 500.

## 14.4 Komponen yang Tidak Digunakan

Berdasarkan pemeriksaan, semua komponen di direktori `components/` tampaknya digunakan. Namun, perlu diverifikasi apakah semua komponen benar-benar terimpor dan dirender.

## 14.5 Potensi Bug

| No | Potensi Bug | Lokasi | Deskripsi |
|----|-------------|--------|-----------|
| 1 | `ExperienceModal.tsx` tidak ada | `components/ExperienceSection.tsx` | File diimpor tetapi tidak ada, akan menyebabkan error runtime |
| 2 | Endpoint `/api/skpi/user/[id]` tidak ada | `app/skpi/page.tsx` | Frontend memanggil endpoint yang tidak ada, akan menghasilkan error 404 |
| 3 | Tidak ada verifikasi kepemilikan data | Semua API route | User A dapat mengakses data user B dengan mengubah `userId` di request |
| 4 | Upload gambar tanpa validasi backend | `app/api/upload/project/route.ts`, `app/api/certificate/route.ts` | User dapat mengunggah file berbahaya (eksekusi .php, .js, dll.) |
| 5 | `localStorage` dapat diubah oleh user | Semua komponen client | User dapat memalsukan data `user` di `localStorage` untuk mengakses data orang lain |


## 14.6 Potensi Masalah Performa

| No | Masalah | Lokasi | Deskripsi |
|----|---------|--------|-----------|
| 1 | Fetch data di setiap komponen tanpa caching | Berbagai komponen | Setiap kali komponen mount, data di-fetch ulang dari API |
| 2 | Gambar disimpan di filesystem lokal | `public/uploads/` | Tidak ada optimasi gambar (kompresi, resize, CDN) |
| 3 | Generate PDF di sisi klien | `app/cv/page.tsx`, `app/skpi/page.tsx` | html2canvas dapat lambat pada halaman dengan banyak konten |
| 4 | Tidak ada pagination | `app/api/project/route.ts`, `app/api/skill/route.ts`, dll. | Semua data diambil sekaligus tanpa batasan |

## 14.7 Technical Debt

| Item | Deskripsi | Prioritas |
|------|-----------|-----------|
| Autentikasi `localStorage` | Perlu diganti dengan JWT atau NextAuth.js | Tinggi |
| Tidak ada middleware proteksi route | Perlu menambahkan `middleware.ts` | Tinggi |
| Tidak ada verifikasi kepemilikan data API | Perlu menambahkan cek autorisasi di setiap endpoint | Tinggi |
| File upload di filesystem lokal | Perlu bermigrasi ke cloud storage untuk production | Tinggi |
| Kode duplikat di modal dan API | Perlu direfaktor menjadi komponen/hooks yang dapat digunakan kembali | Medium |
| Tidak ada testing | Perlu menambahkan unit dan integration test | Medium |
| Tidak ada logging/monitoring | Perlu menambahkan logging dan error tracking | Medium |
| Fitur lupa password belum selesai | Perlu mengimplementasikan backend reset password | Medium |

## 14.8 Rekomendasi Perbaikan Berdasarkan Prioritas

### Prioritas Tinggi (Segera Diperbaiki)

1. **Implementasi autentikasi yang aman** — Ganti `localStorage` dengan JWT atau NextAuth.js, tambahkan middleware proteksi route.
2. **Verifikasi kepemilikan data** — Setiap API route harus memverifikasi apakah user yang terautentikasi adalah pemilik data yang diakses.
3. **Role-based access control** — Tambahkan verifikasi role admin untuk halaman `/admin/*`.
4. **File upload ke cloud storage** — Ganti penyimpanan filesystem lokal dengan cloud storage (S3, Cloudinary, dll.) untuk production.

### Prioritas Medium (Diperbaiki dalam Sprint Mendatang)

5. **Implementasi fitur lupa password** — Tambahkan backend untuk mengirim email reset password.
6. **Perbaiki endpoint yang hilang** — Buat file `app/api/skpi/user/[id]/route.ts` dan `components/ExperienceModal.tsx`.
7. **Tambahkan testing** — Instal Jest/Vitest dan tambahkan unit test untuk komponen dan API.
8. **Refaktor kode duplikat** — Buat custom hook untuk pembacaan user dari `localStorage` dan komponen modal generik.

### Prioritas Low (Diperbaiki Setelah Fitur Utama Selesai)

9. **Tambahkan pagination** — Batasi jumlah data yang diambil per request.
10. **Optimasi gambar** — Tambahkan kompresi dan resize untuk gambar upload.
11. **Tambahkan logging/monitoring** — Integrasikan Sentry atau sejenisnya.
12. **Kebijakan kompleksitas password** — Tambahkan validasi panjang minimum dan karakter khusus.

## 14.9 Kesimpulan Audit

Project Web Portfolio Paramadina memiliki fitur inti yang sudah berfungsi dengan baik (CRUD portofolio, CV generator, SKPI, admin panel). Namun, terdapat beberapa masalah kritis dalam keamanan dan arsitektur yang perlu diperbaiki sebelum project dapat digunakan dalam production, terutama terkait autentikasi, autorisasi, dan penyimpanan file.