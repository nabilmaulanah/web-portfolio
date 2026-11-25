"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  BellOff,
  CheckCheck,
  Loader2,
  Trash2,
} from "lucide-react";
import type { Notification } from "@/lib/types";

function timeAgo(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NotificationsClient() {
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications?limit=50");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Gagal memuat notifikasi.");
      setItems(data.data ?? []);
      setUnread(data.unread ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat notifikasi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markAll() {
    try {
      await fetch("/api/notifications", { method: "POST" });
      await load();
      router.refresh();
    } catch {
      setError("Gagal menandai notifikasi.");
    }
  }

  async function openNotification(item: Notification) {
    if (!item.is_read) {
      await fetch(`/api/notifications/${item.id}`, { method: "PATCH" });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, is_read: true } : row))
      );
      setUnread((value) => Math.max(0, value - 1));
      router.refresh();
    }
    if (item.link) router.push(item.link);
  }

  async function remove(item: Notification) {
    await fetch(`/api/notifications/${item.id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((row) => row.id !== item.id));
    if (!item.is_read) setUnread((value) => Math.max(0, value - 1));
  }

  const visible = filter === "unread" ? items.filter((item) => !item.is_read) : items;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifikasi</h1>
          <p className="text-sm text-slate-500">
            {unread > 0 ? `${unread} notifikasi belum dibaca` : "Semua notifikasi sudah dibaca"}
          </p>
        </div>
        <button onClick={markAll} disabled={unread === 0} className="btn-secondary btn-sm">
          <CheckCheck size={14} /> Tandai semua dibaca
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="mt-5 inline-flex rounded-lg bg-slate-100 p-1 text-sm">
        {(["all", "unread"] as const).map((value) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`rounded-md px-3 py-1.5 font-medium transition ${
              filter === value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
            }`}
          >
            {value === "all" ? "Semua" : "Belum dibaca"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            {filter === "unread" ? <BellOff size={26} /> : <Bell size={26} />}
          </span>
          <h3 className="mt-4 font-semibold text-slate-900">
            {filter === "unread" ? "Tidak ada notifikasi baru" : "Belum ada notifikasi"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Aktivitas koneksi dan SKPI Anda akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          {visible.map((item) => (
            <div
              key={item.id}
              className={`card flex items-start gap-3 p-4 ${
                item.is_read ? "" : "border-l-4 border-l-blue-600"
              }`}
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <Bell size={16} />
              </span>
              <button onClick={() => openNotification(item)} className="min-w-0 flex-1 text-left">
                <p className={`text-sm ${item.is_read ? "font-medium text-slate-700" : "font-semibold text-slate-900"}`}>
                  {item.title}
                </p>
                {item.message && (
                  <p className="mt-0.5 text-sm text-slate-500">{item.message}</p>
                )}
                <p className="mt-1 text-xs text-slate-400">{timeAgo(item.created_at)}</p>
              </button>
              <button
                onClick={() => remove(item)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                aria-label="Hapus notifikasi"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
