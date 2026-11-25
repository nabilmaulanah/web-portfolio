"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, GraduationCap, ShieldCheck, Sparkles } from "lucide-react";

const PRODI = [
  "Teknologi Informasi",
  "Sistem Informasi",
  "Desain Komunikasi Visual",
  "Ilmu Komunikasi",
  "Manajemen",
  "Akuntansi",
  "Psikologi",
  "Hubungan Internasional",
  "Hukum",
  "Filsafat",
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nama: "",
    nim: "",
    prodi: "",
    angkatan: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("Konfirmasi password tidak sama.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Registrasi gagal.");

      if (data.requiresEmailConfirmation) {
        setSuccess(
          "Registrasi berhasil. Silakan cek email untuk verifikasi sebelum masuk."
        );
      } else {
        setSuccess("Registrasi berhasil. Mengarahkan ke dashboard...");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registrasi gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-blue-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 font-bold">
            P
          </span>
          <span className="text-sm font-semibold">Paramadina Portfolio</span>
        </Link>
        <div className="max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Mulai bangun portofolio profesionalmu.
          </h1>
          <p className="mt-4 text-blue-100">
            Satu akun untuk portofolio, koneksi mahasiswa, SKPI, dan CV ramah ATS.
          </p>
          <div className="mt-10 space-y-4">
            {[
              { icon: GraduationCap, text: "Identitas mahasiswa terverifikasi" },
              { icon: Sparkles, text: "Lima template CV siap pakai" },
              { icon: ShieldCheck, text: "Kontrol privasi portofolio" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.text} className="flex items-center gap-3 text-sm">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                    <Icon size={18} />
                  </span>
                  {item.text}
                </div>
              );
            })}
          </div>
        </div>
        <p className="text-xs text-blue-200">
          © {new Date().getFullYear()} Universitas Paramadina
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-lg">
          <Link href="/" className="mb-8 flex items-center gap-2 text-sm font-semibold text-blue-700 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white">
              P
            </span>
            Paramadina Portfolio
          </Link>

          <h2 className="text-2xl font-bold text-slate-900">Buat akun mahasiswa</h2>
          <p className="mt-1 text-sm text-slate-500">
            Gunakan data yang valid agar portofolio dan SKPI dapat diverifikasi.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {success && (
              <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                {success}
              </div>
            )}

            <div>
              <label className="label" htmlFor="nama">Nama lengkap</label>
              <input
                id="nama"
                className="input"
                value={form.nama}
                onChange={(event) => update("nama", event.target.value)}
                placeholder="Nama lengkap"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="nim">NIM</label>
                <input
                  id="nim"
                  className="input"
                  value={form.nim}
                  onChange={(event) => update("nim", event.target.value)}
                  placeholder="Contoh: 22101001"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="angkatan">Angkatan</label>
                <input
                  id="angkatan"
                  type="number"
                  min={2000}
                  max={2100}
                  className="input"
                  value={form.angkatan}
                  onChange={(event) => update("angkatan", event.target.value)}
                  placeholder="2024"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="prodi">Program studi</label>
              <input
                id="prodi"
                className="input"
                list="prodi-options"
                value={form.prodi}
                onChange={(event) => update("prodi", event.target.value)}
                placeholder="Pilih atau ketik program studi"
                required
              />
              <datalist id="prodi-options">
                {PRODI.map((prodi) => (
                  <option key={prodi} value={prodi} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="nama@student.paramadina.ac.id"
                required
                autoComplete="email"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={(event) => update("password", event.target.value)}
                  placeholder="Min. 8 karakter"
                  required
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label className="label" htmlFor="confirmPassword">Konfirmasi</label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="input"
                  value={form.confirmPassword}
                  onChange={(event) => update("confirmPassword", event.target.value)}
                  placeholder="Ulangi password"
                  required
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button className="btn-primary w-full py-3" disabled={loading}>
              {loading ? "Memproses..." : "Daftar"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-blue-700 hover:underline">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
