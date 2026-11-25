# 07. API Documentation

Dokumentasi lengkap seluruh endpoint API (Route Handlers) dalam project `web-portofolio-paramadina`. Semua endpoint berada di direktori `app/api/`.

## 7.1 Ringkasan Endpoint

| No | Endpoint | Method | Deskripsi | Autentikasi |
|----|----------|--------|-----------|-------------|
| 1 | `/api/login` | POST | Login user | Tidak |
| 2 | `/api/register` | POST | Registrasi user baru | Tidak |
| 3 | `/api/contact` | POST | Kirim pesan kontak | Tidak |
| 4 | `/api/dashboard` | GET | Data dashboard user | Tidak |
| 5 | `/api/profile` | GET | Ambil data profil | Tidak |
| 6 | `/api/profile` | POST/PUT | Simpan/update profil | Tidak |
| 7 | `/api/project` | GET/POST | List dan buat project | Tidak |
| 8 | `/api/project/[id]` | PUT/DELETE | Update dan hapus project | Tidak |
| 9 | `/api/skill` | GET/POST | List dan buat skill | Tidak |
| 10 | `/api/skill/[id]` | PUT/DELETE | Update dan hapus skill | Tidak |
| 11 | `/api/experience` | GET/POST | List dan buat experience | Tidak |
| 12 | `/api/experience/[id]` | PUT/DELETE | Update dan hapus experience | Tidak |
| 13 | `/api/certificate` | GET/POST | List dan buat certificate | Tidak |
| 14 | `/api/certificate/[id]` | PUT/DELETE | Update dan hapus certificate | Tidak |
| 15 | `/api/upload/project` | POST | Upload gambar project | Tidak |
| 16 | `/api/cv` | GET | Data lengkap untuk CV | Tidak |
| 17 | `/api/portfolio` | GET | Daftar portfolio publik | Tidak |
| 18 | `/api/skpi` | POST | Ajukan SKPI | Tidak |
| 19 | `/api/admin/messages` | GET | Daftar pesan kontak (admin) | Tidak |
| 20 | `/api/admin/messages/[id]` | GET/PATCH/DELETE | Detail, tandai dibaca, hapus pesan | Tidak |
| 21 | `/api/admin/skpi` | GET | Daftar pengajuan SKPI (admin) | Tidak |
| 22 | `/api/admin/skpi/[id]` | GET/PUT | Detail dan update keputusan SKPI | Tidak |

**Catatan Keamanan:** Tidak ada middleware autentikasi atau autorisasi pada seluruh endpoint API. Akses data berdasarkan `userId` yang diterima dari request body atau query parameter tanpa verifikasi kepemilikan data.


## 7.2 Detail Endpoint

### 7.2.1 POST /api/login

**File:** `app/api/login/route.ts`

**Tujuan:** Memverifikasi email dan password, mengembalikan data user jika berhasil.

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login berhasil",
  "user": { "id", "nama", "email", "nim", "prodi", "angkatan", "profile" }
}
```

**Response (404):** `{ "message": "Email tidak ditemukan" }`  
**Response (401):** `{ "message": "Password salah" }`  
**Response (500):** `{ "message": "Server Error" }`

**Database:** `user_pengguna` (include `profile`)  
**Validasi:** bcrypt.compare untuk verifikasi password.

---

### 7.2.2 POST /api/register

**File:** `app/api/register/route.ts`

**Tujuan:** Membuat user baru dengan password yang di-hash.

**Request Body:**
```json
{
  "nama": "string",
  "nim": "string",
  "prodi": "string",
  "angkatan": "string",
  "email": "string",
  "password": "string",
  "confirmPassword": "string"
}
```

**Response (201):** `{ "message": "Register berhasil", "user": { ... } }`  
**Response (400):** `{ "message": "Email sudah terdaftar" }`  
**Response (500):** `{ "message": "Terjadi kesalahan server", "error": "..." }`

**Database:** `user_pengguna`  
**Validasi:** Cek email duplikat, bcrypt.hash(password, 10).

---

### 7.2.3 POST /api/contact

**File:** `app/api/contact/route.ts`

### 7.2.11 GET /api/skill

**File:** `app/api/skill/route.ts`

**Tujuan:** Mengambil daftar skill milik user.

**Query Params:** `?userId=1`

**Response (200):** Array skill diurutkan berdasarkan `id` desc.

**Database:** `skill` (where `userId`)

---

### 7.2.12 POST /api/skill

**File:** `app/api/skill/route.ts`

**Tujuan:** Membuat skill baru.

**Request Body (JSON):** `{ userId, category, nama_skill, level_skill }`

**Response (200):** Data skill yang dibuat.

**Database:** `skill`

---

### 7.2.13 PUT /api/skill/[id]

**File:** `app/api/skill/[id]/route.ts`

**Tujuan:** Memperbarui skill berdasarkan ID.

**Request Body (JSON):** `{ category, nama_skill, level_skill }`

**Response (200):** Data skill yang diperbarui.

**Database:** `skill` (update by id)

---

### 7.2.14 DELETE /api/skill/[id]

**File:** `app/api/skill/[id]/route.ts`

**Tujuan:** Menghapus skill berdasarkan ID.

**Response (200):** `{ "message": "Skill berhasil dihapus" }`

**Database:** `skill` (delete by id)

---

### 7.2.15 GET /api/experience

**File:** `app/api/experience/route.ts`

**Tujuan:** Mengambil daftar experience milik user.

### 7.2.19 GET /api/certificate

**File:** `app/api/certificate/route.ts`

**Tujuan:** Mengambil daftar certificate milik user.

**Query Params:** `?userId=1`

**Response (200):** Array certificate diurutkan berdasarkan `id` desc.

**Database:** `certificate` (where `userId`)

---

### 7.2.20 POST /api/certificate

**File:** `app/api/certificate/route.ts`

**Tujuan:** Membuat certificate baru (dengan upload gambar).

**Request Body (FormData):** `userId`, `title`, `issuer`, `year`, `image` (file)

**Response (200):** Data certificate yang dibuat.

**Database:** `certificate`

**Catatan:** Gambar disimpan ke `public/uploads/certificate/` menggunakan `fs.writeFileSync`.

---

### 7.2.21 PUT /api/certificate/[id]

**File:** `app/api/certificate/[id]/route.ts`

**Tujuan:** Memperbarui certificate berdasarkan ID.

**Request Body (JSON):** `{ title, issuer, year, image }`

**Response (200):** Data certificate yang diperbarui.

**Database:** `certificate` (update by id)

---

### 7.2.22 DELETE /api/certificate/[id]

**File:** `app/api/certificate/[id]/route.ts`

**Tujuan:** Menghapus certificate berdasarkan ID.

**Response (200):** `{ "success": true }`

**Database:** `certificate` (delete by id)

---

### 7.2.23 POST /api/upload/project

**File:** `app/api/upload/project/route.ts`

**Tujuan:** Mengunggah file gambar project ke filesystem server.

**Request Body (FormData):** `file` (File)

**Response (200):** `{ "success": true, "image": "/uploads/project/filename.jpg" }`

**Response (400):** `{ "message": "File tidak ditemukan" }`  
**Response (500):** `{ "message": "Upload gagal" }`

**Filesystem:** Menyimpan ke `public/uploads/project/` dengan nama file `{timestamp}-{filename}`.

---

### 7.2.24 GET /api/cv

**File:** `app/api/cv/route.ts`

**Tujuan:** Mengambil data lengkap untuk generate CV.

**Query Params:** `?userId=1`

**Response (200):**
```json
{
  "user": { "nama", "nim", "prodi", "angkatan", "email" },
  "profile": { ... },
  "projects": [ ... ],
  "skills": [ ... ],
  "certificates": [ ... ],
  "experiences": [ ... ]
}
```

**Database:** `user_pengguna` (include `profile`, `project`, `skill`, `certificate`, `experience`)

---

### 7.2.25 GET /api/portfolio

**File:** `app/api/portfolio/route.ts`

**Tujuan:** Mengambil daftar semua user dengan profil untuk halaman portfolio publik.

**Response (200):** Array objek `{ id, nama, nim, prodi, angkatan, foto, bio, visibility }`

**Database:** `user_pengguna` (include `profile`)

---

### 7.2.26 POST /api/skpi

**File:** `app/api/skpi/route.ts`

**Tujuan:** Mengajukan SKPI baru.

**Request Body (JSON):** `{ userId }`

**Response (200):** `{ "message": "Pengajuan SKPI berhasil dikirim", "data": { ... } }`

**Response (400):** `{ "message": "SKPI sudah pernah diajukan" }`

**Database:** `skpi` (create dengan status default "Menunggu")

---

### 7.2.27 GET /api/admin/messages

**File:** `app/api/admin/messages/route.ts`

**Tujuan:** Mengambil semua pesan kontak untuk admin.

**Response (200):** `{ "success": true, "data": [ ... ] }`

**Database:** `contact_message` (order by createdAt desc)

---

### 7.2.28 GET/PATCH/DELETE /api/admin/messages/[id]

**File:** `app/api/admin/messages/[id]/route.ts`

**Tujuan:** Detail, tandai dibaca, dan hapus pesan kontak.

- **GET:** Mengembalikan detail pesan by id
- **PATCH:** Set `isRead = true` pada pesan
- **DELETE:** Hapus pesan by id

**Database:** `contact_message`

---

### 7.2.29 GET /api/admin/skpi

**File:** `app/api/admin/skpi/route.ts`

**Tujuan:** Mengambil semua pengajuan SKPI untuk admin.

**Response (200):** Array data skpi dengan relasi `user_pengguna` (select id, nama, nim, prodi)

**Database:** `skpi` (include `user_pengguna`, order by createdAt desc)

---

### 7.2.30 GET/PUT /api/admin/skpi/[id]

**File:** `app/api/admin/skpi/[id]/route.ts`

**Tujuan:** Detail dan update keputusan SKPI.

- **GET:** Mengembalikan detail skpi by id dengan relasi lengkap
- **PUT:** Update `status` dan `catatan` pada skpi

**Request Body (PUT):** `{ status: "Menunggu|Disetujui|Ditolak", catatan: "string" }`

**Database:** `skpi` (update by id)

---

## 7.3 Catatan Penting

- Tidak ada middleware autentikasi pada seluruh endpoint API.
- Tidak ada verifikasi kepemilikan data pada endpoint API.
- Semua response menggunakan format JSON.
- File upload menggunakan `multipart/form-data` dan disimpan di filesystem server.
- Endpoint `/api/skpi/user/[id]` direferensikan di frontend tetapi file fisik tidak ditemukan.

**Query Params:** `?userId=1`

**Response (200):** Array experience diurutkan berdasarkan `startDate` desc.

**Database:** `experience` (where `userId`)

---

### 7.2.16 POST /api/experience

**File:** `app/api/experience/route.ts`

**Tujuan:** Membuat experience baru.

**Request Body (JSON):** `{ userId, jabatan, organisasi, description, startDate, endDate }`

**Response (200):** Data experience yang dibuat.

**Database:** `experience`

---

### 7.2.17 PUT /api/experience/[id]

**File:** `app/api/experience/[id]/route.ts`

**Tujuan:** Memperbarui experience berdasarkan ID.

**Request Body (JSON):** `{ jabatan, organisasi, description, startDate, endDate }`

**Response (200):** Data experience yang diperbarui.

**Database:** `experience` (update by id)

---

### 7.2.18 DELETE /api/experience/[id]

**File:** `app/api/experience/[id]/route.ts`

**Tujuan:** Menghapus experience berdasarkan ID.

**Response (200):** `{ "success": true }`

**Database:** `experience` (delete by id)

**Tujuan:** Menyimpan pesan kontak dari pengunjung.

**Request Body:** `{ "name": "string", "email": "string", "message": "string" }`

**Response (200):** `{ "success": true, "message": "Pesan berhasil dikirim.", "data": { ... } }`  
**Response (400):** `{ "success": false, "message": "Semua field wajib diisi." }`  
**Response (500):** `{ "success": false, "message": "Terjadi kesalahan server." }`

**Database:** `contact_message`

---

### 7.2.4 GET /api/dashboard

**File:** `app/api/dashboard/route.ts`

**Tujuan:** Mengambil data dashboard user termasuk statistik jumlah data.

**Query Params:** `?userId=1`

**Response (200):** Data user dengan `profile` dan `_count` (project, skill, certificate, experience).

**Response (500):** `{ "error": "Dashboard error" }`

**Database:** `user_pengguna` (include `profile`, `_count`)

---

### 7.2.5 GET /api/profile

**File:** `app/api/profile/route.ts`

**Tujuan:** Mengambil data profil user.

**Query Params:** `?userId=1`

**Response (200):** `{ "bio", "alamat", "no_hp", "foto", "visibility" }`

**Database:** `user_pengguna` (include `profile`)

---

### 7.2.6 POST/PUT /api/profile

**File:** `app/api/profile/route.ts`

**Tujuan:** Menyimpan atau memperbarui profil user (termasuk foto dan visibility).

**Request Body (FormData):** `userId`, `bio`, `alamat`, `no_hp`, `visibility`, `foto` (file)

**Response (200):** `{ "success": true, "message": "Profile berhasil disimpan" }`

**Database:** `user_pengguna` (update visibility), `profile` (create atau update)

**Catatan:** Foto disimpan ke `public/uploads/profile/` menggunakan `fs.writeFileSync`.

---

### 7.2.7 GET /api/project

**File:** `app/api/project/route.ts`

**Tujuan:** Mengambil daftar project milik user.

**Query Params:** `?userId=1`

**Response (200):** Array project diurutkan berdasarkan `createdAt` desc.

**Database:** `project` (where `userId`)

---

### 7.2.8 POST /api/project

**File:** `app/api/project/route.ts`

**Tujuan:** Membuat project baru.

**Request Body (FormData):** `userId`, `title`, `description`, `github`, `demo`, `image` (path string), `tech_stack`, `status`

**Response (200):** `{ "success": true, "project": { ... } }`

**Database:** `project`

---

### 7.2.9 PUT /api/project/[id]

**File:** `app/api/project/[id]/route.ts`

**Tujuan:** Memperbarui project berdasarkan ID.

**Request Body (FormData):** `title`, `description`, `github`, `demo`, `image`, `tech_stack`, `status`

**Response (200):** `{ "success": true, "project": { ... } }`

**Database:** `project` (update by id)

---

### 7.2.10 DELETE /api/project/[id]

**File:** `app/api/project/[id]/route.ts`

**Tujuan:** Menghapus project berdasarkan ID.

**Response (200):** `{ "success": true }`

**Database:** `project` (delete by id)