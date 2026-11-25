"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    try {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        if (!active) return;
        setHasSession(Boolean(data.user));
        setReady(true);
      });
    } catch {
      if (active) setReady(true);
    }
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (password !== confirm) {
      setError("Konfirmasi password tidak sama.");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setSuccess("Password berhasil diperbarui. Mengarahkan ke dashboard...");
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <KeyRound size={22} />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Atur password baru</h1>

          {!ready ? (
            <p className="mt-4 text-sm text-slate-500">Memeriksa sesi...</p>
          ) : !hasSession ? (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-slate-600">
                Link reset tidak valid atau sudah kedaluwarsa. Silakan minta link
                baru dari halaman lupa password.
              </p>
              <Link href="/forgot-password" className="btn-primary w-full">
                Minta link baru
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {success}
                </div>
              )}
              <div>
                <label className="label" htmlFor="password">Password baru</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label className="label" htmlFor="confirm">Konfirmasi password</label>
                <input
                  id="confirm"
                  type="password"
                  className="input"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>
              <button className="btn-primary w-full py-3" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
