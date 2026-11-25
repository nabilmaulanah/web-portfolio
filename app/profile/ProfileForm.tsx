"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Camera, CheckCircle2, Loader2, Save } from "lucide-react";
import type { AppUser } from "@/lib/types";

export default function ProfileForm({ user }: { user: AppUser }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(user.profile?.foto ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    nama: user.nama,
    prodi: user.prodi,
    angkatan: String(user.angkatan),
    bio: user.profile?.bio ?? "",
    alamat: user.profile?.alamat ?? "",
    no_hp: user.profile?.no_hp ?? "",
    linkedin: user.profile?.linkedin ?? "",
    github: user.profile?.github ?? "",
    website: user.profile?.website ?? "",
    visibility: user.visibility,
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    if (selected) setPreview(URL.createObjectURL(selected));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (file) body.append("foto", file);

      const res = await fetch("/api/profile", { method: "PUT", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Gagal menyimpan profil.");
      setMessage(data.message ?? "Profil berhasil disimpan.");
      setFile(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setLoading(false);
    }
  }

  const initials = form.nama
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      <div className="card h-fit p-6 lg:sticky lg:top-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt={form.nama}
                className="h-28 w-28 rounded-full border-4 border-white object-cover shadow-md"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700 shadow-inner">
                {initials || "?"}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-white shadow hover:bg-blue-800"
              aria-label="Ganti foto"
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={onFileChange}
            />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">{form.nama}</h2>
          <p className="text-sm text-slate-500">{user.nim}</p>
          <p className="mt-1 text-xs text-slate-400">{user.email}</p>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Visibilitas portofolio</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["Public", "Private"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set("visibility", value)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    form.visibility === value
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {value === "Public" ? "Publik" : "Privat"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6 lg:col-span-2">
        {message && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 size={18} /> {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        <section className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900">Data akademik</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Nama lengkap</label>
              <input className="input" value={form.nama} onChange={(e) => set("nama", e.target.value)} required />
            </div>
            <div>
              <label className="label">NIM</label>
              <input className="input bg-slate-50" value={user.nim} readOnly />
            </div>
            <div>
              <label className="label">Program studi</label>
              <input className="input" value={form.prodi} onChange={(e) => set("prodi", e.target.value)} required />
            </div>
            <div>
              <label className="label">Angkatan</label>
              <input
                className="input"
                type="number"
                min={2000}
                max={2100}
                value={form.angkatan}
                onChange={(e) => set("angkatan", e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Email</label>
              <input className="input bg-slate-50" value={user.email} readOnly />
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900">Tentang Anda</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label">Bio singkat</label>
              <textarea
                className="textarea"
                rows={4}
                maxLength={600}
                value={form.bio}
                onChange={(e) => set("bio", e.target.value)}
                placeholder="Ceritakan minat, keahlian, dan tujuan karier Anda..."
              />
              <p className="mt-1 text-xs text-slate-400">{form.bio.length}/600 karakter</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">No. HP</label>
                <input className="input" value={form.no_hp} onChange={(e) => set("no_hp", e.target.value)} placeholder="08xxxxxxxxxx" />
              </div>
              <div>
                <label className="label">Alamat</label>
                <input className="input" value={form.alamat} onChange={(e) => set("alamat", e.target.value)} />
              </div>
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900">Tautan profesional</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">LinkedIn</label>
              <input className="input" value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="https://linkedin.com/in/..." />
            </div>
            <div>
              <label className="label">GitHub</label>
              <input className="input" value={form.github} onChange={(e) => set("github", e.target.value)} placeholder="https://github.com/..." />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Website / Portofolio</label>
              <input className="input" value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://..." />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button className="btn-primary" disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {loading ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>
      </div>
    </form>
  );
}
