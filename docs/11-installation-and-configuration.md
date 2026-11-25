# 11. Installation and Configuration

## 11.1 Persyaratan Sistem

| Persyaratan | Detail |
|-------------|--------|
| Node.js | v20+ (disarankan) |
| Package Manager | npm, yarn, pnpm, atau bun |
| Database | MySQL Server (via XAMPP atau lainnya) |
| Browser | Chrome, Firefox, Edge, Safari (versi terbaru) |

## 11.2 Langkah Instalasi

### 1. Clone Repository
```bash
git clone https://github.com/nabilmaulanah/web-portfolio-paramadina.git
cd web-portfolio-paramadina
```

### 2. Install Dependensi
```bash
npm install
```

### 3. Konfigurasi Environment Variables

Buat file `.env` di root project dengan isi berikut:

```env
DATABASE_URL="mysql://root:@localhost:3306/portfolio_paramadina"
```

**Catatan:** Sesuaikan username, password, host, port, dan nama database sesuai dengan konfigurasi MySQL Anda.

### 4. Konfigurasi Database

Pastikan MySQL server berjalan dan database `portfolio_paramadina` telah dibuat.

Jalankan migrasi Prisma:
```bash
npx prisma migrate dev
```

Atau jika database sudah ada dan hanya perlu generate client:
```bash
npx prisma generate
```

### 5. Menjalankan Development Server
```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### 6. Build untuk Production
```bash
npm run build
```

### 7. Menjalankan Production Server
```bash
npm start
```

## 11.3 Script Tersedia (package.json)

| Script | Command | Deskripsi |
|--------|---------|-----------|
| `dev` | `next dev` | Menjalankan development server dengan hot reload di port 3000 |
| `build` | `next build` | Build aplikasi untuk production |
| `start` | `next start` | Menjalankan production server |
| `lint` | `eslint` | Menjalankan ESLint untuk memeriksa kode |

## 11.4 Contoh `.env.example`

```
# Database Configuration
DATABASE_URL="mysql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME"

# Contoh untuk XAMPP lokal:
# DATABASE_URL="mysql://root:@localhost:3306/portfolio_paramadina"
```

**Catatan:** Jangan men-commit file `.env` yang berisi kredensial asli. File `.env` sudah termasuk di `.gitignore`.

## 11.5 Konfigurasi Penting

### `tsconfig.json`
- Path alias: `@/*` mengarah ke root project (`"./*"`)
- Strict mode: `true`
- JSX: `react-jsx`

### `next.config.ts`
- Konfigurasi kosong (hanya export default objek kosong)
- Tidak ada opsi khusus Next.js yang dikonfigurasi

### `postcss.config.mjs`
- Plugin: `@tailwindcss/postcss` untuk Tailwind CSS v4

### `eslint.config.mjs`
- Menggunakan `eslint-config-next/core-web-vitals` dan `eslint-config-next/typescript`
- Global ignores: `.next/**`, `out/**`, `build/**`, `next-env.d.ts`

### `prisma/schema.prisma`
- Provider: MySQL
- Generator: prisma-client-js
- Database: `portfolio_paramadina` (dari `DATABASE_URL`)

## 11.6 Verifikasi Instalasi

Setelah instalasi selesai, pastikan halaman berikut dapat diakses:

| URL | Deskripsi |
|-----|-----------|
| `http://localhost:3000` | Halaman beranda (landing page) |
| `http://localhost:3000/login` | Halaman login |
| `http://localhost:3000/register` | Halaman registrasi |
| `http://localhost:3000/dashboard` | Halaman dashboard (perlu login terlebih dahulu) |
| `http://localhost:3000/portfolio` | Halaman portfolio publik |