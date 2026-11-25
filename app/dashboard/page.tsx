import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  Briefcase,
  ChevronRight,
  Code2,
  FileText,
  FolderOpen,
  GraduationCap,
  Network,
  Settings,
  Sparkles,
  UserRoundSearch,
} from "lucide-react";
import AppShell from "@/components/app/AppShell";
import { getSessionUser } from "@/lib/auth";
import ProjectSection from "@/components/ProjectSection";
import SkillSection from "@/components/SkillSection";
import CertificateSection from "@/components/CertificateSection";
import ExperienceSection from "@/components/ExperienceSection";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase, user } = await getSessionUser();

  if (!supabase || !user) {
    redirect("/login?redirect=/dashboard");
  }

  const [projects, skills, certificates, experiences, connections, unread, skpi, notifications] =
    await Promise.all([
      supabase.from("project").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("skill").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("certificate").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("experience").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase
        .from("user_connections")
        .select("id", { count: "exact", head: true })
        .eq("status", "accepted")
        .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
      supabase.from("skpi").select("*").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(4),
    ]);

  const counts = {
    project: projects.count ?? 0,
    skill: skills.count ?? 0,
    certificate: certificates.count ?? 0,
    experience: experiences.count ?? 0,
    connections: connections.count ?? 0,
    unread: unread.count ?? 0,
  };

  const checks = [
    Boolean(user.profile?.foto),
    Boolean(user.profile?.bio),
    Boolean(user.profile?.no_hp),
    counts.project > 0,
    counts.skill > 0,
    counts.certificate > 0 || counts.experience > 0,
  ];
  const completeness = Math.round(
    (checks.filter(Boolean).length / checks.length) * 100
  );

  const skpiStatus = skpi.data?.status ?? null;

  return (
    <AppShell>
      {/* Greeting */}
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-r from-blue-800 to-blue-600 px-6 py-8 text-white sm:px-8">
          <p className="text-sm text-blue-100">Selamat datang kembali,</p>
          <h1 className="mt-1 text-3xl font-bold">{user.nama}</h1>
          <p className="mt-1 text-sm text-blue-100">
            {user.prodi} · Angkatan {user.angkatan} · NIM {user.nim}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/portfolio/${user.id}`} className="btn bg-white text-blue-800 hover:bg-blue-50 btn-sm">
              Lihat portofolio publik
            </Link>
            <Link href="/profile" className="btn bg-white/15 text-white hover:bg-white/25 btn-sm">
              <Settings size={14} /> Edit profil
            </Link>
            <span className="badge bg-white/15 text-white">
              {user.visibility === "Public" ? "Portofolio Publik" : "Portofolio Privat"}
            </span>
          </div>
        </div>
        <div className="grid gap-3 p-6 sm:grid-cols-3 sm:p-8">
          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">Kelengkapan portofolio</span>
              <span className="font-bold text-blue-700">{completeness}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-700 transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Lengkapi foto, bio, kontak, serta minimal satu project dan skill.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">Status SKPI</p>
            <p className="mt-1 font-semibold text-slate-900">
              {skpiStatus
                ? skpiStatus === "DISETUJUI"
                  ? "Disetujui"
                  : skpiStatus === "DITOLAK"
                    ? "Ditolak"
                    : skpiStatus === "DIPROSES"
                      ? "Diproses"
                      : "Menunggu review"
                : "Belum diajukan"}
            </p>
            <Link href="/skpi" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              Kelola SKPI <ChevronRight size={12} />
            </Link>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">Notifikasi belum dibaca</p>
            <p className="mt-1 font-semibold text-slate-900">{counts.unread} notifikasi</p>
            <Link href="/notifications" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              Lihat notifikasi <ChevronRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Project", value: counts.project, icon: FolderOpen, href: "#project" },
          { label: "Skill", value: counts.skill, icon: Code2, href: "#skill" },
          { label: "Sertifikat", value: counts.certificate, icon: Award, href: "#certificate" },
          { label: "Pengalaman", value: counts.experience, icon: Briefcase, href: "#experience" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <a key={stat.label} href={stat.href} className="card card-hover p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={20} />
                </span>
                <span className="text-2xl font-bold text-slate-900">{stat.value}</span>
              </div>
              <p className="mt-3 text-sm font-medium text-slate-600">{stat.label}</p>
            </a>
          );
        })}
      </section>

      {/* Quick actions + notifications */}
      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Aksi cepat</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { href: "/portfolio", label: "Jelajahi mahasiswa", icon: UserRoundSearch, color: "text-blue-700 bg-blue-50" },
              { href: "/connections", label: `Koneksi (${counts.connections})`, icon: Network, color: "text-emerald-700 bg-emerald-50" },
              { href: "/cv-builder", label: "Career Studio", icon: FileText, color: "text-violet-700 bg-violet-50" },
              { href: "/skpi", label: "Ajukan SKPI", icon: GraduationCap, color: "text-amber-700 bg-amber-50" },
              { href: "/profile", label: "Pengaturan profil", icon: Settings, color: "text-slate-700 bg-slate-100" },
              { href: "#project", label: "Tambah project", icon: Sparkles, color: "text-rose-700 bg-rose-50" },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.color}`}>
                    <Icon size={18} />
                  </span>
                  {action.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Notifikasi</h2>
            <Link href="/notifications" className="text-xs font-semibold text-blue-700">
              Semua
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(notifications.data ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada notifikasi.</p>
            ) : (
              (notifications.data ?? []).map((item) => (
                <Link
                  key={item.id}
                  href={item.link ?? "/notifications"}
                  className="block rounded-lg border border-slate-100 px-3 py-2.5 hover:bg-slate-50"
                >
                  <p className="text-sm font-medium text-slate-800">{item.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                    {item.message}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* CRUD sections */}
      <div className="mt-10 space-y-10">
        <div id="project">
          <ProjectSection />
        </div>
        <div id="skill">
          <SkillSection />
        </div>
        <div id="certificate">
          <CertificateSection />
        </div>
        <div id="experience">
          <ExperienceSection />
        </div>
      </div>
    </AppShell>
  );
}
