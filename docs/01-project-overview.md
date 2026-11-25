# 01. Project Overview

## 1. Informasi Umum

| Item | Detail |
|------|--------|
| Nama Project | Web Portfolio Paramadina |
| Versi | 0.1.0 |
| Deskripsi Singkat | Platform portofolio digital untuk mahasiswa Universitas Paramadina |
| Repository | `https://github.com/nabilmaulanah/web-portfolio-paramadina.git` |
| Branch | `main` |
| Commit Terbaru | `320677ed906ac4b6e70c6cba626b6f40a24ccb29` |
| Platform Pengembangan | XAMPP (Windows), Next.js App Router |
| Tanggal Dokumentasi | 21 November 2026 |

## 2. Tujuan Project

Project ini bertujuan untuk menyediakan platform digital yang memungkinkan mahasiswa Universitas Paramadina membangun dan mengelola portofolio profesional secara online. Platform ini memfasilitasi pemaparan proyek akademik, keterampilan, sertifikat, pengalaman organisasi/magang, serta pencapaian dalam satu halaman yang dapat diakses oleh dosen dan recruiter.

## 3. Latar Belakang dan Permasalahan

Mahasiswa membutuhkan satu platform terpusat untuk menampilkan kompetensi mereka secara profesional. Tanpa platform ini, data portofolio tersebar di berbagai media dan sulit dibagikan secara terstruktur kepada pihak yang berkepentingan (dosen pembimbing, recruiter, perusahaan).

## 4. Target Pengguna

| Aktor | Peran |
|-------|-------|
| Mahasiswa | Membuat akun, mengelola profil, project, skill, certificate, experience, membuat CV, dan mengajukan SKPI |
| Dosen | Melihat portofolio mahasiswa melalui halaman publik |
| Recruiter / Perusahaan | Melihat portofolio mahasiswa publik |
| Admin | Mengelola pesan kontak dan menilai pengajuan SKPI |

## 5. Solusi yang Ditawarkan

1. **Sistem Autentikasi** — Registrasi dan login untuk mahasiswa.
2. **Manajemen Profil** — Edit data diri, bio, alamat, no HP, foto, dan visibilitas portfolio.
3. **Manajemen Portofolio** — CRUD project, skill, certificate, dan experience.
4. **Generator CV** — Membuat CV dalam format PDF berdasarkan data portofolio.
5. **Pengajuan SKPI** — Ajukan Surat Keterangan Pendamping Ijazah dan pantau status.
6. **Portfolio Publik** — Daftar portfolio mahasiswa yang bersifat Public.
7. **Panel Admin** — Mengelola pesan kontak dan review pengajuan SKPI.

## 6. Fitur Utama

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Registrasi & Login | Buat akun dan login dengan email/password | Selesai |
| Dashboard | Ringkasan data user dan statistik portofolio | Selesai |
| Kelola Profil | Edit profil, foto, dan visibilitas | Selesai |
| Kelola Project | Tambah, edit, hapus project (dengan upload gambar) | Selesai |
| Kelola Skill | Tambah, edit, hapus keterampilan | Selesai |
| Kelola Certificate | Tambah, edit, hapus sertifikat (dengan upload gambar) | Selesai |
| Kelola Experience | Tambah, edit, hapus pengalaman organisasi/pekerjaan | Selesai |
| CV Generator | Unduh CV dalam format PDF | Selesai |
| Pengajuan SKPI | Ajukan dan pantau status SKPI | Selesai |
| Portfolio Publik | Lihat portfolio mahasiswa lain (Public) | Selesai |
| Form Kontak | Kirim pesan ke admin | Selesai |
| Admin: Inbox Pesan | Lihat, tandai dibaca, hapus pesan kontak | Selesai |
| Admin: Review SKPI | Setujui/tolak pengajuan SKPI dengan catatan | Selesai |

## 7. Fitur Pendukung

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Lupa Password | Halaman UI tersedia, tetapi tidak ada backend untuk mengirim email reset | UI saja (belum selesai) |
| Edit Profil dari Dashboard | Tautan ke `/dashboard/edit-profile` disebutkan di DashboardHero tetapi halaman tidak ditemukan dalam struktur file | Terjadi inkonsistensi (belum dapat diverifikasi) |

## 8. Platform dan Teknologi

- **Platform:** Web (Next.js App Router)
- **Database:** MySQL (melalui Prisma ORM)
- **Styling:** Tailwind CSS v4
- **Bahasa:** TypeScript

## 9. Status Pengembangan

Project dalam tahap pengembangan awal (versi 0.1.0). Fitur inti sudah terimplementasi tetapi terdapat beberapa fitur yang belum selesai atau hanya berupa UI tanpa backend (lihat bagian Fitur Pendukung dan Audit di dokumen terpisah).
