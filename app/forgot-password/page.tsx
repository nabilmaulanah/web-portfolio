"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Gagal mengirim email.");
      setMessage(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/login"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-700"
        >
          <ArrowLeft size={16} /> Kembali ke login
        </Link>

        <div className="card p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Mail size={22} />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Lupa password?</h1>
          <p className="mt-1 text-sm text-slate-500">
            Masukkan email akun Anda. Kami akan mengirim link untuk membuat
            password baru.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {message && (
              <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                {message}
              </div>
            )}
            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@student.paramadina.ac.id"
                required
              />
            </div>
            <button className="btn-primary w-full py-3" disabled={loading}>
              {loading ? "Mengirim..." : "Kirim link reset"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
