"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, FileCheck2, Loader2 } from "lucide-react";
import type { SKPI } from "@/lib/types";

interface SkpiRow extends SKPI {
  user_pengguna: { id: string; nama: string; nim: string; prodi: string; angkatan: number };
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  MENUNGGU: { label: "Menunggu", className: "badge-amber" },
  DIPROSES: { label: "Diproses", className: "badge-blue" },
  DISETUJUI: { label: "Disetujui", className: "badge-green" },
  DITOLAK: { label: "Ditolak", className: "badge-red" },
};

export default function AdminSkpiClient() {
  const [data, setData] = useState<SkpiRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/skpi");
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal memuat SKPI.");
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat SKPI.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = data.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
  }, {});

  const visible = filter === "ALL" ? data : data.filter((row) => row.status === filter);

  const tabs = ["ALL", "MENUNGGU", "DIPROSES", "DISETUJUI", "DITOLAK"];

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Review SKPI</h1>
        <p className="text-sm text-slate-500">
          Verifikasi pengajuan Surat Keterangan Pendamping Ijazah mahasiswa.
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const label = tab === "ALL" ? "Semua" : STATUS_META[tab].label;
          const count = tab === "ALL" ? data.length : counts[tab] ?? 0;
          return (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FileCheck2 size={26} />
          </span>
          <h3 className="mt-4 font-semibold text-slate-900">Tidak ada pengajuan</h3>
          <p className="mt-1 text-sm text-slate-500">
            Pengajuan SKPI mahasiswa akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Mahasiswa</th>
                <th className="px-4 py-3">NIM</th>
                <th className="px-4 py-3">Prodi</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Diajukan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => {
                const meta = STATUS_META[row.status] ?? STATUS_META.MENUNGGU;
                return (
                  <tr key={row.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{row.user_pengguna?.nama ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-600">{row.user_pengguna?.nim ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-600">{row.user_pengguna?.prodi ?? "-"}</td>
                    <td className="px-4 py-3"><span className={meta.className}>{meta.label}</span></td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(row.created_at).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/skpi/${row.id}`} className="btn-secondary btn-sm">
                        Review <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
