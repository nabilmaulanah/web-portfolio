# 08. Authentication and Security

## 8.1 Sistem Autentikasi

Project ini menggunakan pendekatan autentikasi sederhana melalui `localStorage` browser, tanpa menggunakan NextAuth.js, Auth.js, JWT, atau session server-side.

### Alur Autentikasi

| Tahap | Deskripsi | Lokasi Kode |
|-------|-----------|-------------|
| Login | User mengisi email/password, server verifikasi, data user disimpan ke `localStorage` | `app/api/login/route.ts`, `app/login/page.tsx` |
| Registrasi | User membuat akun baru, password di-hash dengan bcrypt | `app/api/register/route.ts`, `app/register/page.tsx` |
| Logout | `localStorage.removeItem("user")`, redirect ke `/` | `components/DashboardNavbar.tsx` |
| Session | Data user disimpan di `localStorage` dengan kunci `"user"` | Berbagai komponen client |

### Kode Terkait

**Login (`app/login/page.tsx`):**
```typescript
localStorage.setItem("user", JSON.stringify(data.user));
router.push("/dashboard");
```

**Logout (`components/DashboardNavbar.tsx`):**
```typescript
localStorage.removeItem("user");
router.push("/");
```

**Ambil data user (contoh di `components/ProjectSection.tsx`):**
```typescript
const user = typeof window !== "undefined"
  ? JSON.parse(localStorage.getItem("user") || "{}")
  : null;
```

## 8.2 Password Handling

- Password di-hash menggunakan **bcrypt** dengan salt rounds 10 (`app/api/register/route.ts`).
- Verifikasi password menggunakan `bcrypt.compare` (`app/api/login/route.ts`).
- Password disimpan di kolom `password` (VarChar 255) di tabel `user_pengguna`.

**Catatan:** Tidak ada kebijakan ketat untuk kompleksitas password (minimum panjang, simbol, dll.) di level frontend atau backend.

## 8.3 Role dan Authorization

Project tidak memiliki sistem role yang jelas. Namun, secara implisit terdapat dua jenis pengguna:

| Role | Identifikasi | Akses |
|------|-------------|-------|
| Mahasiswa | Memiliki data di `localStorage` setelah login | Dashboard, profil, project, skill, certificate, experience, CV, SKPI |
| Admin | Tidak teridentifikasi secara eksplisit di kode | Halaman `/admin/messages` dan `/admin/skpi` (tidak ada proteksi route) |

**Masalah:** Tidak ada mekanisme untuk membedakan admin dari mahasiswa biasa. Halaman admin dapat diakses oleh siapa saja yang mengetahui URL.

## 8.4 Protected Routes

**Tidak ada protected routes yang diimplementasikan.** Tidak ada middleware Next.js (`middleware.ts`) yang memeriksa apakah user telah login sebelum mengakses halaman seperti `/dashboard`, `/cv`, `/skpi`, atau halaman admin.

- Halaman `/dashboard` dapat diakses langsung tanpa login, meskipun data akan kosong karena tidak ada user di `localStorage`.
- Halaman admin (`/admin/messages`, `/admin/skpi`) juga tidak dilindungi.

## 8.5 Validasi Input

### Validasi yang Ada

| Validasi | Lokasi | Deskripsi |
|----------|--------|-----------|
| Password konfirmasi cocok | `app/register/page.tsx` | Memeriksa `password === confirmPassword` sebelum submit |

## 8.6 File Upload Security

File gambar disimpan di `public/uploads/` menggunakan `fs.writeFileSync` di API route.

**Potensi Risiko:**
- Tidak ada validasi ekstensi file di backend (hanya di frontend melalui `accept="image/*"`).
- Tidak ada validasi ukuran file maksimal.
- Nama file menggunakan timestamp + nama asli, yang dapat menyebabkan nama file terlalu panjang atau karakter khusus.
- File disimpan di direktori publik yang dapat diakses langsung melalui URL.

## 8.7 Environment Variables

File `.env` hanya berisi:
```
DATABASE_URL="mysql://root:@localhost:3306/portfolio_paramadina"
```

**Masalah:**
- Kredensial database (username `root`, password kosong) tertulis dalam file `.env` yang diabaikan Git (`.gitignore`).
- Tidak ada variabel untuk secret key, JWT secret, atau konfigurasi keamanan lainnya.
- `.env` sudah termasuk di `.gitignore`, sehingga tidak akan ter-commit ke repository.

## 8.8 Audit Keamanan — Potensi Kerentanan

| No | Masalah | Tingkat Risiko | Deskripsi | Lokasi |
|----|---------|----------------|-----------|--------|
| 1 | Tidak ada autentikasi session server-side | **High** | Menggunakan `localStorage` yang rentan terhadap XSS dan tidak dapat diinvalidasi dari server | `app/login/page.tsx`, `components/DashboardNavbar.tsx` |
| 2 | Tidak ada middleware proteksi route | **High** | Halaman `/dashboard`, `/cv`, `/skpi`, dan admin dapat diakses tanpa login | Seluruh halaman di `app/` |
| 3 | Tidak ada verifikasi kepemilikan data API | **High** | Endpoint API menerima `userId` dari client tanpa verifikasi apakah requester adalah pemilik data | Semua API route di `app/api/` |
| 4 | Tidak ada role-based access control | **Medium** | Halaman admin tidak memiliki pemeriksaan apakah user adalah admin | `app/admin/` |
| 5 | File upload tanpa validasi backend | **Medium** | Tidak ada pengecekan tipe file atau ukuran file di server | `app/api/upload/project/route.ts`, `app/api/profile/route.ts`, `app/api/certificate/route.ts` |
| 6 | Password tanpa kebijakan kompleksitas | **Low** | Tidak ada validasi panjang minimum atau karakter khusus untuk password | `app/register/page.tsx`, `app/api/register/route.ts` |
| 7 | Kredensial database di `.env` | **Low** | Username `root` dan password kosong dalam file env | `.env` |

## 8.9 Rekomendasi Keamanan

1. Implementasikan middleware Next.js untuk proteksi route (`/dashboard`, `/cv`, `/skpi`, `/admin/*`).
2. Ganti session `localStorage` dengan JWT atau NextAuth.js untuk autentikasi yang aman.
3. Tambahkan verifikasi kepemilikan data di setiap API route (bandingkan `userId` dari request dengan user yang terautentikasi).
4. Implementasikan role-based access control untuk halaman admin.
5. Tambahkan validasi tipe file dan ukuran file untuk upload gambar di backend.
6. Tambahkan kebijakan kompleksitas password (minimum 8 karakter, huruf besar, angka, simbol).
7. Hapus password kosong untuk user `root` di database production.
| Semua field kontak wajib diisi | `app/api/contact/route.ts` | Memeriksa `name`, `email`, `message` tidak kosong |
| Email duplikat (register) | `app/api/register/route.ts` | Cek `user_pengguna` dengan email yang sama |
| File upload tidak kosong | `app/api/upload/project/route.ts` | Memeriksa `file` ada dalam FormData |

### Validasi yang Kurang

- Tidak ada validasi format email di backend.
- Tidak ada validasi panjang minimum/maximum untuk password.
- Tidak ada validasi tipe file atau ukuran file untuk upload gambar (hanya `accept="image/*"` di frontend).
- Tidak ada sanitasi input untuk mencegah XSS atau SQL injection (namun Prisma menggunakan parameterized query, sehingga risiko SQL injection rendah).
