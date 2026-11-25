# 09. UI/UX Documentation

## 9.1 Sistem Desain

### Warna
| Warna | Kelas Tailwind | Penggunaan |
|-------|---------------|------------|
| Biru Utama | `blue-700` | Tombol utama, tautan aksen, judul utama |
| Biru Hover | `blue-800` | Hover state tombol utama |
| Abu-abu Gelap | `gray-900` | Background footer |
| Abu-abu Sedang | `gray-600` | Teks sekunder |
| Abu-abu Terang | `gray-50`, `gray-100` | Background sekusi |
| Hijau | `green-600`, `green-700` | Status "Disetujui", tombol sukses |
| Merah | `red-500`, `red-600` | Tombol hapus, status "Ditolak" |
| Kuning | `yellow-500` | Tombol edit experience, status "Menunggu" |

### Tipografi
- Font utama: **Geist Sans** (sans-serif) melalui `next/font/google`
- Font monospace: **Geist Mono** melalui `next/font/google`
- Fallback: Arial, Helvetica, sans-serif (dinyatakan di `globals.css`)

### Layout
- Container maksimal: `max-w-7xl` dengan margin `mx-auto`
- Padding horizontal: `px-5` (mobile), `px-6`/`px-8` (desktop)
- Jarak antar elemen: Menggunakan gap dan spacing konsisten (mb-4, mb-6, mb-8, mb-10, mb-12, mb-16, mb-20)
- Border radius: `rounded-xl`, `rounded-2xl`, `rounded-3xl` untuk kartu dan modal
- Shadow: `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`

## 9.2 Breakpoint dan Responsive

Tailwind CSS v4 digunakan dengan breakpoint standar:
- `sm:` (640px)
- `md:` (768px)
- `lg:` (1024px)
- `xl:` (1280px)

**Contoh implementasi responsive:**
- Navbar: Menu navigasi tersembunyi di mobile (`hidden md:flex`), ditampilkan di desktop.
- Grid fitur: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`

## 9.3 Dokumentasi Halaman

### 9.3.1 Landing Page (`/`)

| Elemen | Deskripsi |
|--------|-----------|
| Navbar | Logo "Paramadina Portfolio", navigasi (Home, About, Feature, Contact), tombol Login |
| Hero | Judul "Bangun Portofolio Digital Profesional", deskripsi, 2 CTA (Mulai Sekarang, Lihat Portfolio), gambar UPM logo |
| About | 3 kartu: Tujuan, Fitur, Manfaat |
| Feature | 6 fitur dengan ikon emoji (Project, Skill, Certificate, Experience, CV Generator, Generate SKPI) |
| Footer | Form kontak (Nama, Email, Pesan), informasi email/lokasi/sosial media, navigasi bawah, copyright |

### 9.3.2 Login (`/login`)

| Elemen | Deskripsi |
|--------|-----------|
| Layout | Tengah layar, kartu putih dengan bayangan |
| Form | Input Email, Input Password, checkbox Remember Me, tautan Lupa Password, tombol Login |
| Navigasi | Tautan ke Daftar untuk pengguna baru |

### 9.3.3 Registrasi (`/register`)

| Elemen | Deskripsi |
|--------|-----------|
| Layout | Tengah layar, kartu putih dengan bayangan |
| Form | Nama Lengkap, NIM, Program Studi, Angkatan, Email, Password, Konfirmasi Password |
| Tombol | Daftar |
| Navigasi | Tautan ke Login untuk pengguna yang sudah punya akun |

### 9.3.4 Lupa Password (`/forgot-password`)

| Elemen | Deskripsi |
|--------|-----------|
| Layout | Tengah layar, kartu putih |
| Form | Input Email, tombol Kirim Link Reset |
| Navigasi | Tautan Kembali ke Login |
| **Catatan:** Hanya UI, tidak ada fungsionalitas backend |

### 9.3.5 Dashboard (`/dashboard`)

| Elemen | Deskripsi |
|--------|-----------|
| DashboardNavbar | Logo, menu navigasi, informasi "Halo... {nama}", tombol Logout, menu mobile |
| DashboardHero | Selamat datang, nama user, NIM, prodi, angkatan, bio, profil foto, statistik, tombol aksi |
| ProjectSection | Daftar project dengan tombol Tambah, Edit, Hapus |
| SkillSection | Daftar skill dengan tombol Tambah, Edit, Hapus |
| CertificateSection | Daftar sertifikat dengan tombol Tambah, Edit, Hapus |
| ExperienceSection | Daftar experience dalam timeline dengan tombol Tambah, Edit, Hapus |
| PortfolioManager | Grid pintas ke Project, Skill, Certificate, Experience, Buat CV, Generate SKPI |

## 9.4 Kondisi Loading dan State

| Komponen | Loading State | Empty State | Error State |
|----------|--------------|-------------|-------------|
| ProjectSection | "Memuat Project..." | "Belum ada Project..." | Alert "Gagal menghapus project" |
| SkillSection | "Memuat Skill..." | "Belum ada Skill..." | Alert "Gagal menambahkan skill" |
| CertificateSection | (tidak ada loading eksplisit) | (tidak ada empty state eksplisit) | Alert "Gagal menambahkan certificate" |
| ExperienceSection | (tidak ada loading eksplisit) | (tidak ada empty state eksplisit) | Alert "Gagal menambahkan experience" |
| DashboardHero | "Memuat data..." | "Data dashboard tidak ditemukan." | (tidak ada error state eksplisit) |
| CV Page | "Loading CV..." | "Data CV tidak ditemukan" | Alert "Gagal membuat PDF" |
| SKPI Page | "Loading..." | Form Ajukan SKPI | (tidak ada error state eksplisit) |
| Portfolio Page | "Loading..." | "Belum ada portfolio." | (tidak ada error state eksplisit) |
| Admin Messages | (tabel dengan loading prop) | "Belum ada pesan." | (tidak ada error state eksplisit) |
| Admin SKPI | "Loading..." | "Belum ada pengajuan SKPI" | (tidak ada error state eksplisit) |

## 9.5 Modal Form

| Modal | File | Field |
|-------|------|-------|
| Tambah Project | `AddProjectModal.tsx` | Judul, Deskripsi, GitHub, Demo, Tech Stack, Status, Gambar |
| Edit Project | `EditProjectModal.tsx` | Sama dengan Tambah, plus preview gambar |
| Tambah Skill | `AddSkillModal.tsx` | Kategori, Nama Skill, Level |
| Edit Skill | `EditSkillModal.tsx` | Kategori, Nama Skill, Level (dropdown) |
| Tambah Experience | `AddExperienceModal.tsx` | Jabatan, Organisasi, Tanggal Mulai, Tanggal Selesai, Deskripsi |
| Edit Experience | `EditExperienceModal.tsx` | Sama dengan Tambah |
| Tambah Certificate | `AddCertificateModal.tsx` | Nama Certificate, Penerbit, Tahun, Gambar |
| Edit Certificate | `EditCertificateModal.tsx` | Nama Certificate, Penerbit, Tahun, Gambar (input teks) |

## 9.6 Konsistensi Desain

- Semua tombol utama menggunakan warna `bg-blue-700 hover:bg-blue-800 text-white`.
- Semua tombol batal menggunakan `bg-gray-200`.
- Semua tombol hapus menggunakan `bg-red-500 text-white`.
- Semua modal menggunakan backdrop `bg-black/40` atau `bg-black/50` dengan konten `bg-white rounded-3xl`.
- Semua form input menggunakan `border rounded-xl px-4 py-3` atau `w-full border p-3 rounded-xl`.
- Semua halaman menggunakan font sans-serif dengan latar belakang `bg-gray-50` atau `bg-gray-100` untuk dashboard.

### 9.3.6 CV Generator (`/cv`)

| Elemen | Deskripsi |
|--------|-----------|
| Header | Judul "Buat CV", tombol Download PDF |
| CVPreview | Preview CV dengan layout 2 kolom (sidebar contact/skill/certificate, konten utama experience/project), ukuran kertas A4 |
| **Fitur:** Unduh CV dalam format PDF menggunakan html2canvas + jspdf |

### 9.3.7 SKPI (`/skpi`)

| Status | Tampilan |
|--------|----------|
| Belum ada pengajuan | Pesan "Anda belum memiliki pengajuan SKPI", tombol Ajukan SKPI |
| Menunggu | Ikon ⏳, pesan "Menunggu Persetujuan Admin" |
| Disetujui | Preview SKPI (SKPIPreview), tombol Download PDF |
| Ditolak | Pesan "SKPI Ditolak", catatan admin, tombol Ajukan Ulang |

### 9.3.8 Portfolio Publik (`/portfolio`)

| Elemen | Deskripsi |
|--------|-----------|
| Header | Judul "Portfolio Mahasiswa", Universitas Paramadina |
| Grid | Kartu mahasiswa dengan foto profil, nama, prodi, angkatan, status visibilitas, bio, tombol Lihat Portfolio |
| **Catatan:** Portfolio Private tidak dapat dilihat (tombol disabled) |

### 9.3.9 Admin: Inbox Pesan (`/admin/messages`)

| Elemen | Deskripsi |
|--------|-----------|
| Statistik | 3 kartu: Total Pesan, Belum Dibaca (kuning), Sudah Dibaca (hijau) |
| Pencarian | Input cari nama atau email |
| Tabel | MessageTable dengan kolom: Nama, Email, Pesan, Status, Tanggal, Aksi (Read, Delete) |

### 9.3.10 Admin: Daftar SKPI (`/admin/skpi`)

| Elemen | Deskripsi |
|--------|-----------|
| Header | Judul "Pengajuan SKPI Mahasiswa" |
| Tabel | Nama, NIM, Program Studi, Status (badge warna), Aksi (Review) |

### 9.3.11 Admin: Review SKPI (`/admin/skpi/[id]`)

| Elemen | Deskripsi |
|--------|-----------|
| Identitas | Nama, NIM, Program Studi, Email mahasiswa |
| Data Portofolio | Profile, Project, Skill, Certificate, Experience |
| Keputusan Admin | Dropdown status, textarea catatan, tombol Simpan Keputusan |

- Grid project: `grid md:grid-cols-2 xl:grid-cols-3`
- Hero: `grid-cols-1 lg:grid-cols-2`
- Dashboard hero: `grid lg:grid-cols-2`
