"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  Search,
  Trash2,
} from "lucide-react";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function AdminMessagesClient() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/messages");
      const data = await res.json();
      if (!data.success) throw new Error(data.message ?? "Gagal memuat pesan.");
      setMessages(data.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pesan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markRead(id: string) {
    await fetch(`/api/admin/messages/${id}`, { method: "PATCH" });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Hapus pesan ini?")) return;
    await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = messages.filter(
    (item) =>
      item.name.toLowerCase().includes(keyword.toLowerCase()) ||
      item.email.toLowerCase().includes(keyword.toLowerCase()) ||
      item.message.toLowerCase().includes(keyword.toLowerCase())
  );

  const unread = messages.filter((item) => !item.is_read).length;
  const read = messages.length - unread;

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Inbox</h1>
        <p className="text-sm text-slate-500">Pesan dari formulir kontak landing page.</p>
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total pesan", value: messages.length, icon: Inbox, color: "bg-blue-50 text-blue-700" },
          { label: "Belum dibaca", value: unread, icon: Mail, color: "bg-amber-50 text-amber-600" },
          { label: "Sudah dibaca", value: read, icon: MailOpen, color: "bg-emerald-50 text-emerald-700" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card flex items-center gap-3 p-5">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                <Icon size={20} />
              </span>
              <div>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-xs text-slate-500">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mt-6 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari nama, email, atau isi pesan..."
          className="input pl-9"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Inbox size={26} />
          </span>
          <h3 className="mt-4 font-semibold text-slate-900">Belum ada pesan</h3>
          <p className="mt-1 text-sm text-slate-500">Pesan baru akan muncul di sini.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`card p-4 ${item.is_read ? "" : "border-l-4 border-l-blue-600"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    {!item.is_read && <span className="badge-blue">Baru</span>}
                  </div>
                  <a href={`mailto:${item.email}`} className="text-xs text-blue-700 hover:underline">
                    {item.email}
                  </a>
                </div>
                <p className="text-xs text-slate-400">
                  {new Date(item.created_at).toLocaleString("id-ID")}
                </p>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.message}</p>
              <div className="mt-3 flex gap-2">
                {!item.is_read && (
                  <button onClick={() => markRead(item.id)} className="btn-secondary btn-sm">
                    <Check size={12} /> Tandai dibaca
                  </button>
                )}
                <button onClick={() => remove(item.id)} className="btn-secondary btn-sm text-red-600">
                  <Trash2 size={12} /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
