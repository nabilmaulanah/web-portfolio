import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white">
              P
            </span>
            <span className="text-sm font-bold text-slate-900">
              Paramadina Portfolio
            </span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-500">
            Platform portofolio digital mahasiswa Universitas Paramadina untuk
            menampilkan karya, pengalaman, dan pencapaian secara profesional.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Platform</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-500">
            <li>
              <Link href="/portfolio" className="hover:text-blue-700">
                Jelajahi Mahasiswa
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-blue-700">
                Daftar
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-blue-700">
                Masuk
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Bantuan</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-500">
            <li>
              <Link href="/#kontak" className="hover:text-blue-700">
                Kontak
              </Link>
            </li>
            <li>
              <Link href="/#cara-kerja" className="hover:text-blue-700">
                Cara Kerja
              </Link>
            </li>
            <li>
              <Link href="/#fitur" className="hover:text-blue-700">
                Fitur
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-5">
        <p className="container-page text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Web Portfolio Paramadina. Dibangun untuk
          mahasiswa Universitas Paramadina.
        </p>
      </div>
    </footer>
  );
}
