# 05. Features and User Flows

## 5.1 Daftar Fitur

| No | Fitur | Aktor | Halaman | Status |
|----|-------|-------|---------|--------|
| 1 | Landing Page | Publik | `/` | Selesai |
| 2 | Registrasi | Publik | `/register` | Selesai |
| 3 | Login | Publik | `/login` | Selesai |
| 4 | Lupa Password | Publik | `/forgot-password` | UI saja (belum selesai) |
| 5 | Dashboard | Mahasiswa | `/dashboard` | Selesai |
| 6 | Kelola Profil | Mahasiswa | `/dashboard` (via API) | Selesai |
| 7 | Kelola Project | Mahasiswa | `/dashboard` | Selesai |
| 8 | Kelola Skill | Mahasiswa | `/dashboard` | Selesai |
| 9 | Kelola Certificate | Mahasiswa | `/dashboard` | Selesai |
| 10 | Kelola Experience | Mahasiswa | `/dashboard` | Selesai |
| 11 | CV Generator | Mahasiswa | `/cv` | Selesai |
| 12 | Pengajuan SKPI | Mahasiswa | `/skpi` | Selesai |
| 13 | Portfolio Publik | Publik | `/portfolio` | Selesai |
| 14 | Form Kontak | Publik | `/` (Footer) | Selesai |
| 15 | Admin: Inbox Pesan | Admin | `/admin/messages` | Selesai |
| 16 | Admin: Review SKPI | Admin | `/admin/skpi`, `/admin/skpi/[id]` | Selesai |

## 5.2 User Flow: Sebelum Login

```mermaid
flowchart TD
    Start([Masuk ke /]) --> Landing[Halaman Beranda / Landing Page]
    Landing -->|Klik Login| Login[Halaman Login]
    Landing -->|Klik Daftar| Register[Halaman Registrasi]
    Landing -->|Klik Lihat Portfolio| Portfolio[Halaman Portfolio Publik]
    Landing -->|Kirim Pesan| Contact[Form Kontak di Footer]
    
    Register -->|Sukses| Login
    Login -->|Sukses| Dashboard[Dashboard Mahasiswa /dashboard]
    
    subgraph Publik
    Landing
    Login
    Register
    Portfolio
    Contact
    end
```

### Deskripsi Alur Sebelum Login

1. Pengunjung masuk ke halaman beranda (`/`).
2. Terdapat opsi: Login, Registrasi, Lihat Portfolio, atau kirim pesan kontak.
3. Jika memilih Registrasi → diarahkan ke `/register`, setelah berhasil dialihkan ke `/login`.
4. Jika memilih Login → diarahkan ke `/login`, setelah berhasil dialihkan ke `/dashboard`.
5. Jika memilih Lihat Portfolio → diarahkan ke `/portfolio` (daftar mahasiswa dengan portfolio Public).
6. Form kontak di Footer dapat diakses tanpa login.


## 5.3 User Flow: Registrasi dan Login

```mermaid
flowchart TD
    Start([Mulai Registrasi/Login]) --> RegPage[Halaman Registrasi /register]
    
    RegPage -->|Isi Form: nama, nim, prodi, angkatan, email, password, confirmPassword| RegValidate{Validasi: password == confirmPassword?}
    
    RegValidate -->|Tidak sama| RegAlert[Alert: Password tidak sama!]
    RegAlert --> RegPage
    
    RegValidate -->|Sama| RegAPI[POST /api/register]
    RegAPI -->|Email sudah terdaftar| RegError[Alert: Email sudah terdaftar]
    RegError --> RegPage
    
    RegAPI -->|Sukses| RegSuccess[Alert: Register berhasil]
    RegSuccess --> LoginPage[Halaman Login /login]
    
    LoginPage -->|Isi Form: email, password| LoginAPI[POST /api/login]
    LoginAPI -->|Email tidak ditemukan / Password salah| LoginError[Alert: Login gagal]
    LoginError --> LoginPage
    
    LoginAPI -->|Sukses| SetStorage[Simpan user ke localStorage]
    SetStorage --> Redirect[Redirect ke /dashboard]
    
    subgraf Registrasi
    RegPage
    RegValidate
    RegAPI
    RegSuccess
    end
    
    subgraf Login
    LoginPage
    LoginAPI
    SetStorage
    Redirect
    end
```

### Deskripsi Alur Registrasi dan Login

**Registrasi:**
1. Pengguna mengisi formulir registrasi (nama, NIM, prodi, angkatan, email, password, konfirmasi password).

## 5.4 User Flow: Kelola Portofolio

```mermaid
flowchart TD
    Start([Masuk ke Dashboard]) --> Dash[Dashboard /dashboard]
    Dash -->|Pilih fitur| Section[Section: Project / Skill / Certificate / Experience]
    Section -->|Tampilkan data dari API| LoadData[GET /api/{resource}?userId={id}]
    LoadData -->|Render| List[Daftar item dalam kartu]
    List -->|Klik + Tambah| AddModal[Modal Tambah]
    List -->|Klik Edit| EditModal[Modal Edit]
    List -->|Klik Hapus| DeleteConfirm{ Konfirmasi hapus? }
    AddModal -->|Isi form & submit| AddAPI[POST /api/{resource}]
    AddAPI -->|Sukses| Reload[Reload data]
    EditModal -->|Isi form & submit| EditAPI[PUT /api/{resource}/{id}]
    EditAPI -->|Sukses| Reload
    DeleteConfirm -->|Ya| DeleteAPI[DELETE /api/{resource}/{id}]
    DeleteAPI -->|Sukses| Reload
    Reload --> List
```

### Deskripsi Alur Kelola Portofolio

1. Masuk ke dashboard (`/dashboard`).
2. Pilih fitur yang ingin dikelola (Project, Skill, Certificate, atau Experience) melalui `PortfolioManager`.
3. Data dimuat dari API sesuai user yang login (diambil dari `localStorage`).
4. Pengguna dapat:
   - **Tambah:** Buka modal, isi formulir, submit. Data dikirim ke `POST /api/{resource}` (untuk project dan certificate menggunakan FormData dengan upload gambar).
   - **Edit:** Pilih item, buka modal edit, ubah data, submit. Data dikirim ke `PUT /api/{resource}/{id}`.
   - **Hapus:** Konfirmasi hapus, lalu `DELETE /api/{resource}/{id}`.
5. Setelah berhasil, data dimuat ulang (`reload`).
2. Frontend memvalidasi bahwa password dan konfirmasi password sama.
3. Request `POST /api/register` dikirim ke server.
4. Server memeriksa apakah email sudah terdaftar. Jika ya, kembalikan error 400.
5. Server hash password dengan bcrypt, lalu buat user baru di tabel `user_pengguna`.
6. Respon berhasil dikirim, frontend menampilkan alert dan redirect ke `/login`.

**Login:**
1. Pengguna mengisi email dan password.
2. Request `POST /api/login` dikirim ke server.
3. Server mencari user berdasarkan email. Jika tidak ditemukan, kembalikan 404.
4. Server verifikasi password dengan bcrypt.compare. Jika salah, kembalikan 401.
5. Jika berhasil, server mengembalikan data user (termasuk profil).
6. Frontend menyimpan data user ke `localStorage` dengan kunci `"user"`, lalu redirect ke `/dashboard`.

## 5.5 User Flow: CV Generator

```mermaid
flowchart TD
    Start([Masuk ke /cv]) --> CVPage[Halaman CV /cv]
    CVPage -->|Ambil user.id dari localStorage| GetUser[Baca user.id]
    GetUser -->|GET /api/cv?userId={id}| CVAPI[Ambul data lengkap CV]
    CVAPI -->|Data CV| CVPreview[Render CVPreview]
    CVPreview -->|Klik Download PDF| Download[html2canvas + jspdf]
    Download -->|Generate PDF| SavePDF[Unduh file CV-{nama}.pdf]
```

### Deskripsi Alur CV Generator

1. Pengguna masuk ke halaman `/cv`.
2. Aplikasi mengambil `user.id` dari `localStorage`.
3. Request `GET /api/cv?userId={id}` untuk mengambil data lengkap (user, profile, project, skill, certificate, experience).
4. Data dirender dalam komponen `CVPreview` dengan layout CV profesional.
5. Pengguna klik tombol "Download PDF".
6. `html2canvas` merender elemen CV menjadi canvas, lalu `jspdf` mengonversinya ke PDF dan mengunduh sebagai `CV-{nama}.pdf`.

## 5.6 User Flow: Pengajuan SKPI

```mermaid
flowchart TD
    Start([Masuk ke /skpi]) --> SKPIPage[Halaman SKPI /skpi]
    SKPIPage -->|Ambil user.id dari localStorage| GetSKPI[GET /api/skpi/user/{id}]
    GetSKPI -->|Belum ada| NoSKPI[Belum ada pengajuan]
    GetSKPI -->|Data ada| CheckStatus{Status?}
    NoSKPI -->|Tombol Ajukan SKPI| Ajukan[POST /api/skpi]
    Ajukan -->|Sukses| Reload[Reload data]
    CheckStatus -->|Menunggu| Waiting[Menunggu Persetujuan Admin]
    CheckStatus -->|Disetujui| Approved[Tampilkan SKPI Preview + Download PDF]
    CheckStatus -->|Ditolak| Rejected[SKPI Ditolak + Catatan Admin + Tombol Ajukan Ulang]
    Approved -->|Download PDF| SKPIPDF[Unduh SKPI-{nama}.pdf]
```

### Deskripsi Alur Pengajuan SKPI

1. Pengguna masuk ke halaman `/skpi`.
2. Aplikasi mengambil `user.id` dari `localStorage` dan memanggil endpoint untuk mendapatkan data SKPI.
3. Jika belum ada pengajuan: tampilkan tombol "Ajukan SKPI". Klik tombol akan memanggil `POST /api/skpi` dengan `userId`, membuat data SKPI dengan status "Menunggu".
4. Jika status "Menunggu": tampilkan layar menunggu persetujuan admin.
5. Jika status "Disetujui": tampilkan preview SKPI (SKPIPreview) dan tombol "Download PDF".
6. Jika status "Ditolak": tampilkan catatan alasan penolakan dan tombol "Ajukan Ulang".

## 5.7 User Flow: Admin

```mermaid
flowchart TD
    Start([Admin Masuk ke /admin]) --> AdminDash[Panel Admin]
    AdminDash -->|Inbox Pesan| Messages[/admin/messages]
    AdminDash -->|Pengajuan SKPI| SKPIList[/admin/skpi]
    Messages -->|Tabel pesan| MsgTable[MessageTable]
    MsgTable -->|Tandai Dibaca| PATCH[PATCH /api/admin/messages/{id}]
    MsgTable -->|Hapus Pesan| DELETE[DELETE /api/admin/messages/{id}]
    SKPIList -->|Daftar pengajuan| SKPITable[Tabel pengajuan SKPI]
    SKPITable -->|Klik Review| Review[/admin/skpi/{id}]
    Review -->|Detail mahasiswa + semua data portofolio| ReviewDetail[Tampilkan detail]
    Review -->|Pilih status + Catatan| PUT[PUT /api/admin/skpi/{id}]
    PUT -->|Sukses| ReloadSKPI[Reload data SKPI]
```

### Deskripsi Alur Admin

**Manajemen Pesan Kontak:**
1. Admin masuk ke `/admin/messages`.
2. Tabel menampilkan semua pesan kontak dengan statistik (total, belum dibaca, sudah dibaca).
3. Admin dapat menandai pesan sebagai sudah dibaca (`PATCH`) atau menghapus pesan (`DELETE`).

**Review Pengajuan SKPI:**
1. Admin masuk ke `/admin/skpi` untuk melihat daftar semua pengajuan.
2. Admin klik "Review" pada suatu pengajuan untuk membuka halaman detail `/admin/skpi/{id}`.
3. Halaman detail menampilkan identitas mahasiswa, profil, project, skill, certificate, dan experience.
4. Admin memilih status (Menunggu/Disetujui/Ditolak) dan menambahkan catatan.
5. Admin klik "Simpan Keputusan" untuk mengirim `PUT /api/admin/skpi/{id}`.

## 5.8 Alur Error dan Kondisi Gagal

| Skenario | Penanganan | Lokasi Kode |
|----------|-----------|-------------|
| Login gagal (email tidak ditemukan) | Alert "Email tidak ditemukan", status 404 | `app/api/login/route.ts` |
| Login gagal (password salah) | Alert "Password salah", status 401 | `app/api/login/route.ts` |
| Registrasi email duplikat | Alert "Email sudah terdaftar", status 400 | `app/api/register/route.ts` |
| Password tidak sama (registrasi) | Alert di frontend, tidak mengirim request | `app/register/page.tsx` |
| Data tidak ditemukan (CV/SKPI) | Tampilkan pesan "Data tidak ditemukan" | `app/cv/page.tsx`, `app/skpi/page.tsx` |
| Upload gambar gagal | Alert "Upload gagal" atau "Gagal tambah project/certificate" | `app/api/upload/project/route.ts` |
| Server error | Alert "Terjadi kesalahan server", status 500 | Semua API route |