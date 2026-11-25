"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  BriefcaseBusiness,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { AppUser } from "@/lib/types";

const studentItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/portfolio", label: "Jelajahi Mahasiswa", icon: Search },
  { href: "/connections", label: "Connections", icon: Users },
  { href: "/cv-builder", label: "Career Studio", icon: FileText },
  { href: "/skpi", label: "SKPI", icon: GraduationCap },
  { href: "/profile", label: "Pengaturan Profil", icon: Settings },
];

const adminItems = [
  { href: "/admin/messages", label: "Admin Inbox", icon: BriefcaseBusiness },
  { href: "/admin/skpi", label: "Review SKPI", icon: ShieldCheck },
];

export default function AppNav({
  user,
  unread,
}: {
  user: AppUser;
  unread: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const items = user.role === "admin" ? [...studentItems, ...adminItems] : studentItems;

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const nav = (
    <>
      <Link
        href="/dashboard"
        className="mb-8 flex items-center gap-2 px-2 text-lg font-bold text-white"
        onClick={() => setOpen(false)}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
          P
        </span>
        <span>
          Paramadina
          <span className="block text-[11px] font-medium text-blue-200">
            Portfolio
          </span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-white/15 text-white"
                  : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
        <Link
          href="/notifications"
          onClick={() => setOpen(false)}
          className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-3">
            <Bell size={18} /> Notifikasi
          </span>
          {unread > 0 && (
            <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Link>
        <div className="rounded-xl bg-white/10 px-3 py-3">
          <p className="truncate text-sm font-semibold text-white">{user.nama}</p>
          <p className="truncate text-xs text-blue-200">{user.prodi}</p>
          <button
            onClick={logout}
            disabled={loggingOut}
            className="mt-2 flex w-full items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 disabled:opacity-60"
          >
            <LogOut size={14} /> {loggingOut ? "Keluar..." : "Logout"}
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white">
            P
          </span>
          Paramadina
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <Bell size={20} />
            {unread > 0 && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
            )}
          </Link>
          <button
            onClick={() => setOpen((value) => !value)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Buka menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col overflow-y-auto bg-blue-800 p-4">
            {nav}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto bg-blue-800 p-4 lg:flex">
        {nav}
      </aside>
    </>
  );
}
