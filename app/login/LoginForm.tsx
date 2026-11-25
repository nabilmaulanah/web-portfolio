"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, GraduationCap, ShieldCheck, Sparkles } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get("error") ? decodeURIComponent(searchParams.get("error")!) : ""
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Login gagal.");
      router.push(redirect);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal.");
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
            Selamat datang kembali.
          </h1>
          <p className="mt-4 text-blue-100">
            Masuk untuk mengelola portofolio, membangun koneksi, dan menyiapkan
            CV profesional Anda.
          </p>
          <div className="mt-10 space-y-4">
            {[
              { icon: GraduationCap, text: "Portofolio akademik terintegrasi" },
              { icon: Sparkles, text: "Career Studio dengan CV ramah ATS" },
              { icon: ShieldCheck, text: "Data terlindungi Row Level Security" },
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
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2 text-sm font-semibold text-blue-700 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white">
              P
            </span>
            Paramadina Portfolio
          </Link>

          <h2 className="text-2xl font-bold text-slate-900">Masuk ke akun</h2>
          <p className="mt-1 text-sm text-slate-500">
            Gunakan email dan password yang terdaftar.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="nama@student.paramadina.ac.id"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label" htmlFor="password">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="mb-1.5 text-xs font-medium text-blue-700 hover:underline"
                >
                  Lupa password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="input pr-11"
                  placeholder="Masukkan password"
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button className="btn-primary w-full py-3" disabled={loading}>
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Belum punya akun?{" "}
            <Link href="/register" className="font-semibold text-blue-700 hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
