# 04. System Architecture

## 4.1 Arsitektur Secara Keseluruhan

Aplikasi Web Portfolio Paramadina menggunakan arsitektur **monolitik full-stack** dengan Next.js App Router. Frontend dan backend ada dalam satu aplikasi yang sama. Komunikasi antara klien dan server dilakukan melalui **API Route Handlers** internal (`/api/*`) yang dipanggil menggunakan native `fetch()` dari komponen React.

## 4.2 High-Level System Architecture (Mermaid)

```mermaid
graph TD
    User[Pengguna / Browser] --> LB[Browser / Client]
    LB -->|Next.js App Router| Pages[Halaman / page.tsx]
    Pages -->|Render| Components[React Components]
    Components -->|fetch()| API[API Route Handlers /app/api/]
    API -->|Prisma Client| DB[(MySQL Database)]
    API -->|fs.writeFileSync| FS[Public/uploads/]
    FS -->|Static File| Browser[Browser menampilkan gambar]
    
    subgraph Client Side
    LB
    Pages
    Components
    end
    
    subgraph Server Side (Next.js)
    API
    end
    
    subgraph Data Layer
    DB
    FS
    end
```

### Penjelasan Diagram

| Komponen | Deskripsi |
|----------|-----------|
| **User / Browser** | Pengguna akhir yang mengakses aplikasi melalui browser web. |
| **Next.js App Router** | Menangani routing halaman dan API routes dalam satu aplikasi. |
| **React Components** | Komponen frontend (klien) yang merender UI dan menangani interaksi pengguna. |
| **API Route Handlers** | Endpoint backend (`/api/*`) yang memproses request dan berkomunikasi dengan database. |
| **Prisma Client** | ORM yang terhubung ke MySQL untuk query dan mutasi data. |
| **MySQL Database** | Penyimpanan data relasional (user, profil, project, skill, dll.). |
| **Public/uploads/** | Sistem file untuk penyimpanan gambar (profil, project, certificate). |

## 4.3 Component Architecture (Mermaid)

```mermaid
graph TD
    RootLayout[Root Layout / layout.tsx] --> Home[Home / page.tsx]
    RootLayout --> Login[Login / login/page.tsx]
    RootLayout --> Register[Register / register/page.tsx]
    RootLayout --> Dashboard[Dashboard / dashboard/page.tsx]
    RootLayout --> CV[CV / cv/page.tsx]
    RootLayout --> SKPI[SKPI / skpi/page.tsx]
    RootLayout --> Portfolio[Portfolio / portfolio/page.tsx]
    RootLayout --> AdminMessages[Admin Messages / admin/messages/page.tsx]
    RootLayout --> AdminSKPI[Admin SKPI / admin/skpi/page.tsx]
    
    Home --> Navbar[Navbar]
    Home --> Hero[Hero]
    Home --> About[About]
    Home --> Feature[Feature]
    Home --> Footer[Footer]
    
    Dashboard --> DashNavbar[DashboardNavbar]
    Dashboard --> DashHero[DashboardHero]
    Dashboard --> ProjectSection[ProjectSection]
    Dashboard --> SkillSection[SkillSection]
    Dashboard --> CertSection[CertificateSection]
    Dashboard --> ExpSection[ExperienceSection]
    Dashboard --> PortfolioManager[PortfolioManager]
    Dashboard --> Footer
    
    ProjectSection --> AddProjectModal[AddProjectModal]
    ProjectSection --> EditProjectModal[EditProjectModal]
    SkillSection --> AddSkillModal[AddSkillModal]
    SkillSection --> EditSkillModal[EditSkillModal]
    CertSection --> AddCertificateModal[AddCertificateModal]
    CertSection --> EditCertificateModal[EditCertificateModal]
    ExpSection --> AddExperienceModal[AddExperienceModal]
    ExpSection --> EditExperienceModal[EditExperienceModal]
    
    CV --> CVPreview[CVPreview]
    SKPI --> SKPIPreview[SKPIPreview]
    
    AdminMessages --> MessageTable[MessageTable]
```

### Penjelasan Komponen Utama

| Komponen | Tipe | Deskripsi |
|----------|------|-----------|
| `Navbar` | Client | Navigasi landing page. |
| `Hero` | Client | Seksi utama landing page. |
| `About` | Client | Informasi tentang platform. |
| `Feature` | Client | 6 fitur utama dengan ikon. |
| `Footer` | Client | Footer dengan form kontak. |
| `DashboardNavbar` | Client | Navigasi dashboard dengan logout. |
| `DashboardHero` | Client | Info user dan statistik portofolio. |
| `PortfolioManager` | Client | Grid pintas ke fitur kelola portofolio. |
| `ProjectSection` | Client | CRUD project dengan modal. |
| `SkillSection` | Client | CRUD skill dengan modal. |
| `CertificateSection` | Client | CRUD certificate dengan modal. |
| `ExperienceSection` | Client | CRUD experience dengan modal. |
| `CVPreview` | Client | Preview CV untuk export PDF. |
| `SKPIPreview` | Client | Preview SKPI untuk export PDF. |
| `MessageTable` | Client | Tabel pesan kontak untuk admin. |

## 4.4 Data Flow Diagram (Mermaid)

```mermaid
sequenceDiagram
    participant User as Pengguna
    participant UI as React Component
    participant API as API Route Handler
    participant Prisma as Prisma Client
    participant DB as MySQL Database
    
    User->>UI: Aksi (klik submit, klik hapus, dll.)
    UI->>API: fetch() request (GET/POST/PUT/DELETE)
    API->>Prisma: Query atau mutasi data
    Prisma->>DB: SQL query
    DB-->>Prisma: Hasil query
    Prisma-->>API: Data dalam format JavaScript object
    API-->>UI: JSON response
    UI-->>User: Update tampilan UI
```

### Alur Request dan Response

1. **User** melakukan interaksi pada UI (misalnya: klik tombol "Simpan" pada modal tambah project).
2. **React Component** menangani event, mengumpulkan data dari form state, lalu memanggil `fetch()` ke endpoint API yang sesuai (misalnya `POST /api/project`).
3. **API Route Handler** menerima request, memvalidasi input, lalu memanggil Prisma Client untuk melakukan operasi database.
4. **Prisma Client** mengeksekusi SQL ke MySQL.
5. **MySQL** mengembalikan hasil ke Prisma, lalu ke API Route Handler.
6. **API Route Handler** mengembalikan response JSON ke frontend.
7. **React Component** memperbarui state dan merender ulang UI berdasarkan response.

## 4.5 Deployment Architecture (Mermaid)

```mermaid
graph TD
    Dev[Developer / Localhost] -->|npm run dev| LocalServer[Next.js Dev Server :3000]
    LocalServer --> LocalDB[(MySQL Local / XAMPP)]
    
    Build[npm run build] --> Production[Next.js Production Server]
    Production -->|ENV: DATABASE_URL| ProdDB[(MySQL Production)]
    Production -->|Static Assets| CDN[Vercel CDN / Hosting]
    
    User-->|Access URL| Production
```

### Catatan Deployment

- **Development:** Dijalankan secara lokal dengan `npm run dev`, database MySQL melalui XAMPP di localhost.
- **Production:** Direkomendasikan untuk di-deploy ke Vercel (seperti yang disebutkan dalam README.md).
- **Database Production:** Perlu disiapkan terpisah (tidak dikonfigurasi dalam project saat ini).
- **File Upload:** Gambar disimpan di `public/uploads/` pada filesystem server. Dalam deployment serverless (Vercel), ini bisa menjadi masalah karena filesystem bersifat ephemeral. Perlu penyimpanan cloud (S3, Cloudinary, dll.) untuk production.

## 4.6 Pengelolaan State

State aplikasi dikelola melalui beberapa mekanisme:

| Mekanisme | Digunakan Untuk | Lokasi |
|-----------|----------------|--------|
| `localStorage` | Menyimpan data user setelah login (session simulasi) | `login/page.tsx`, `dashboard/` komponen, `cv/page.tsx`, `skpi/page.tsx` |
| React `useState` | State lokal komponen (form, loading, modal open/close) | Semua komponen client |
| React `useEffect` | Fetch data saat komponen mount | `DashboardHero`, `ProjectSection`, `SkillSection`, dll. |
| URL SearchParams | Filter dan parameter query API | Semua API route GET |

## 4.7 Pengelolaan Session

- Tidak ada session server-side (tidak ada cookie session, tidak ada JWT).
- Data user disimpan di `localStorage` dengan kunci `"user"` setelah login berhasil.
- Logout dilakukan dengan `localStorage.removeItem("user")` dan redirect ke `/`.
- **Catatan:** Ini adalah pendekatan sementara. Kode `login/page.tsx` mencantumkan komentar: *"simpan session sementara (nanti kita upgrade ke Auth.js)"*.

## 4.8 Integrasi Database

- ORM: Prisma Client (`@prisma/client`).
- Koneksi database melalui `DATABASE_URL` di `.env`.
- Singleton Prisma Client di `lib/prisma.ts` untuk menghindari banyak instance di development (hot reload).
- Semua API route mengimpor `prisma` dari `@/lib/prisma`.