"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Loader2,
  Network,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { UserConnection } from "@/lib/types";

interface MiniUser {
  id: string;
  nama: string;
  prodi: string;
  angkatan: number;
  foto: string | null;
  bio: string | null;
}

interface ConnectionRow extends UserConnection {
  direction: "incoming" | "outgoing";
  other: MiniUser;
}

interface ConnectionsResponse {
  connections: ConnectionRow[];
  incoming: ConnectionRow[];
  outgoing: ConnectionRow[];
  counts: { connections: number; incoming: number; outgoing: number };
  message?: string;
}

type Tab = "connections" | "incoming" | "outgoing";

export default function ConnectionsClient() {
  const [data, setData] = useState<ConnectionsResponse | null>(null);
  const [tab, setTab] = useState<Tab>("connections");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/connections");
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal memuat koneksi.");
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat koneksi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(id: string, action: "accept" | "reject" | "cancel" | "remove") {
    setActingId(id);
    setError("");
    try {
      const res = await fetch(`/api/connections/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal memproses koneksi.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses koneksi.");
    } finally {
      setActingId(null);
    }
  }

  const tabs: { key: Tab; label: string; count: number; icon: typeof Users }[] = [
    { key: "connections", label: "Koneksi", count: data?.counts.connections ?? 0, icon: Users },
    { key: "incoming", label: "Masuk", count: data?.counts.incoming ?? 0, icon: UserPlus },
    { key: "outgoing", label: "Terkirim", count: data?.counts.outgoing ?? 0, icon: Network },
  ];

  const rows =
    tab === "connections"
      ? data?.connections ?? []
      : tab === "incoming"
        ? data?.incoming ?? []
        : data?.outgoing ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Koneksi</h1>
          <p className="text-sm text-slate-500">
            Bangun jaringan dengan sesama mahasiswa Paramadina.
          </p>
        </div>
        <Link href="/portfolio" className="btn-primary btn-sm">
          <UserPlus size={14} /> Cari mahasiswa
        </Link>
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="mt-6 flex gap-2 border-b border-slate-200">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                tab === item.key
                  ? "border-blue-700 text-blue-700"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon size={16} /> {item.label}
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Users size={26} />
          </span>
          <h3 className="mt-4 font-semibold text-slate-900">
            {tab === "connections"
              ? "Belum punya koneksi"
              : tab === "incoming"
                ? "Tidak ada permintaan masuk"
                : "Belum mengirim permintaan"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Jelajahi portofolio mahasiswa lain dan kirim permintaan koneksi.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {rows.map((row) => {
            const initials = row.other.nama
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase();
            const busy = actingId === row.id;
            return (
              <div key={row.id} className="card flex items-start gap-3 p-4">
                {row.other.foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={row.other.foto} alt={row.other.nama} className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                    {initials || "?"}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/portfolio/${row.other.id}`}
                    className="truncate font-semibold text-slate-900 hover:text-blue-700"
                  >
                    {row.other.nama}
                  </Link>
                  <p className="truncate text-xs text-slate-500">
                    {row.other.prodi} · {row.other.angkatan}
                  </p>
                  {row.other.bio && (
                    <p className="mt-1 line-clamp-1 text-xs text-slate-400">{row.other.bio}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {tab === "incoming" && (
                      <>
                        <button onClick={() => act(row.id, "accept")} disabled={busy} className="btn-primary btn-sm">
                          {busy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Terima
                        </button>
                        <button onClick={() => act(row.id, "reject")} disabled={busy} className="btn-secondary btn-sm">
                          <X size={12} /> Tolak
                        </button>
                      </>
                    )}
                    {tab === "outgoing" && (
                      <button onClick={() => act(row.id, "cancel")} disabled={busy} className="btn-secondary btn-sm">
                        <X size={12} /> Batalkan
                      </button>
                    )}
                    {tab === "connections" && (
                      <button onClick={() => act(row.id, "remove")} disabled={busy} className="btn-secondary btn-sm text-red-600">
                        <UserMinus size={12} /> Hapus koneksi
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
