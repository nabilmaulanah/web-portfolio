"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Loader2, Save } from "lucide-react";
import SKPIPreview from "@/components/SKPIPreview";

const STATUSES = [
  { value: "MENUNGGU", label: "Menunggu" },
  { value: "DIPROSES", label: "Diproses" },
  { value: "DISETUJUI", label: "Disetujui" },
  { value: "DITOLAK", label: "Ditolak" },
];

export default function AdminSkpiReview({ id }: { id: string }) {
  const [data, setData] = useState<any>(null);
  const [status, setStatus] = useState("MENUNGGU");
  const [catatan, setCatatan] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/skpi/${id}`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal memuat data.");
      setData(result);
      setStatus(result.status ?? "MENUNGGU");
      setCatatan(result.catatan ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function simpan() {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/skpi/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, catatan }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal menyimpan.");
      setMessage(result.message ?? "Keputusan disimpan.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-slate-400">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="card p-6">
        <p className="text-sm text-red-700">{error}</p>
        <Link href="/admin/skpi" className="btn-secondary mt-4 btn-sm">Kembali</Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/admin/skpi" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-700">
        <ArrowLeft size={15} /> Kembali ke daftar
      </Link>

      <div className="mt-4 grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="overflow-x-auto">
          <SKPIPreview data={data} />
        </div>

        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Keputusan</h2>
            {message && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <CheckCircle2 size={16} /> {message}
              </div>
            )}
            {error && (
              <div className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}
            <div className="mt-4">
              <label className="label">Status</label>
              <select className="input" value={status} onChange={(event) => setStatus(event.target.value)}>
                {STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <label className="label">Catatan untuk mahasiswa</label>
              <textarea
                className="textarea"
                rows={5}
                value={catatan}
                onChange={(event) => setCatatan(event.target.value)}
                placeholder="Wajib diisi jika menolak pengajuan."
              />
            </div>
            <button onClick={simpan} disabled={saving} className="btn-primary mt-4 w-full">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? "Menyimpan..." : "Simpan keputusan"}
            </button>
          </div>

          <div className="card p-6 text-sm text-slate-600">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Pemohon</h2>
            <p className="mt-2 font-semibold text-slate-900">{data?.user_pengguna?.nama}</p>
            <p>{data?.user_pengguna?.nim}</p>
            <p>{data?.user_pengguna?.prodi} · {data?.user_pengguna?.angkatan}</p>
            <p className="mt-2 break-all text-xs text-slate-500">{data?.user_pengguna?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
