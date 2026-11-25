import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  FileText,
  GraduationCap,
  LayoutGrid,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import PublicHeader from "@/components/site/PublicHeader";
import Footer from "@/components/Footer";
import ContactForm from "@/components/landing/ContactForm";
import { getSessionUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

async function loadStats() {
  if (!isSupabaseConfigured()) {
    return { students: 0, projects: 0, certificates: 0 };
  }
  try {
    const supabase = await createClient();
    const [students, projects, certificates] = await Promise.all([
      supabase
        .from("user_pengguna")
        .select("id", { count: "exact", head: true })
        .eq("visibility", "Public"),
      supabase.from("project").select("id", { count: "exact", head: true }),
      supabase.from("certificate").select("id", { count: "exact", head: true }),
    ]);
    return {
      students: students.count ?? 0,
      projects: projects.count ?? 0,
      certificates: certificates.count ?? 0,
    };
  } catch {
    return { students: 0, projects: 0, certificates: 0 };
  }
}

const features = [
  {
    icon: UserRound,
    title: "Portofolio Profesional",
    description:
      "Kelola profil, project, skill, sertifikat, dan pengalaman organisasi dalam satu halaman yang rapi.",
  },
  {
    icon: Search,
    title: "Direktori Mahasiswa",
    description:
      "Temukan mahasiswa berdasarkan nama, NIM, program studi, angkatan, atau keahlian.",
  },
  {
    icon: Network,
    title: "Koneksi Antar Mahasiswa",
    description:
      "Bangun jaringan dengan mahasiswa lain melalui permintaan koneksi yang disetujui kedua pihak.",
  },
  {
    icon: FileText,
    title: "Career Studio",
    description:
      "Susun CV ramah ATS dengan lima template, import data portofolio, dan ekspor PDF.",
  },
  {
    icon: ShieldCheck,
    title: "Pengajuan SKPI",
    description:
      "Ajukan Surat Keterangan Pendamping Ijazah dan pantau statusnya secara transparan.",
  },
  {
    icon: BookOpenCheck,
    title: "Panel Admin",
    description:
      "Admin dapat meninjau pengajuan SKPI dan pesan masuk dengan kontrol akses yang ketat.",
  },
];

const steps = [
  {
    title: "Buat akun",
    description: "Daftar dengan email kampus dan lengkapi identitas mahasiswa.",
  },
  {
    title: "Bangun portofolio",
    description: "Tambahkan project, skill, sertifikat, dan pengalaman Anda.",
  },
  {
    title: "Terhubung",
    description: "Temukan mahasiswa lain dan kirim permintaan koneksi.",
  },
  {
    title: "Siap melamar",
    description: "Susun CV ATS di Career Studio lalu unduh dalam PDF.",
  },
];

export default async function Home() {
  const { user } = await getSessionUser();
  const stats = await loadStats();

  return (
    <div className="min-h-screen bg-white">
      <PublicHeader
        user={user ? { nama: user.nama, role: user.role } : null}
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white">
        <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-in">
            <span className="badge-brand">
              <Sparkles size={14} /> Platform Portofolio Mahasiswa
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Tampilkan karyamu,
              <span className="text-blue-700"> bangun koneksi</span>, siap
              memasuki karier.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              Web Portfolio Paramadina membantu mahasiswa menyusun portofolio
              digital, menemukan peluang kolaborasi, dan membuat CV ramah ATS
              dalam satu platform.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={user ? "/dashboard" : "/register"} className="btn-primary px-6 py-3">
                {user ? "Buka Dashboard" : "Mulai Sekarang"}
                <ArrowRight size={18} />
              </Link>
              <Link href="/portfolio" className="btn-outline px-6 py-3">
                Jelajahi Mahasiswa
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-emerald-500" /> Gratis
                untuk mahasiswa
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-emerald-500" /> Data
                aman dengan RLS
              </span>
            </div>
          </div>

          {/* Mock portfolio card */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-blue-100/60 blur-2xl" />
            <div className="relative card overflow-hidden">
              <div className="h-24 bg-gradient-to-r from-blue-700 to-blue-500" />
              <div className="px-6 pb-6">
                <div className="-mt-10 flex items-end gap-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-slate-200 text-2xl font-bold text-slate-500">
                    MP
                  </div>
                  <div className="pb-1">
                    <p className="font-bold text-slate-900">Mahasiswa Paramadina</p>
                    <p className="text-sm text-slate-500">Teknologi Informasi · 2023</p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-sm text-slate-600">
                  Mahasiswa yang berfokus pada pengembangan web, desain produk,
                  dan analisis data untuk menciptakan solusi digital.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {["React", "Next.js", "UI/UX", "Data"].map((tag) => (
                    <span key={tag} className="badge-brand">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "Project", value: "12" },
                    { label: "Sertifikat", value: "8" },
                    { label: "Koneksi", value: "24" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-50 py-3">
                      <p className="text-lg font-bold text-slate-900">{item.value}</p>
                      <p className="text-xs text-slate-500">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {(stats.students > 0 || stats.projects > 0) && (
          <div className="border-y border-slate-200 bg-white/70">
            <div className="container-page grid grid-cols-3 divide-x divide-slate-200 py-6">
              {[
                { label: "Mahasiswa Publik", value: stats.students },
                { label: "Project", value: stats.projects },
                { label: "Sertifikat", value: stats.certificates },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl font-bold text-slate-900 sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500 sm:text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* FITUR */}
      <section id="fitur" className="container-page py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="badge-brand">Fitur Utama</span>
          <h2 className="section-title mt-4">
            Semua yang dibutuhkan untuk portofolio yang meyakinkan
          </h2>
          <p className="section-subtitle">
            Dirancang untuk kebutuhan mahasiswa, dari dokumentasi karya sampai
            persiapan melamar kerja.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="card card-hover p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={22} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CARA KERJA */}
      <section id="cara-kerja" className="bg-slate-50 py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge-brand">Cara Kerja</span>
            <h2 className="section-title mt-4">Empat langkah menuju portofolio siap pakai</h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HIGHLIGHT CAREER STUDIO */}
      <section className="container-page py-20">
        <div className="grid items-center gap-10 rounded-3xl bg-slate-900 p-8 text-white sm:p-12 lg:grid-cols-2">
          <div>
            <span className="badge bg-white/15 text-white">Career Studio</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight">
              CV ramah ATS, tanpa ribet format
            </h2>
            <p className="mt-4 text-slate-300">
              Import data portofolio, pilih template, edit isi, dan unduh PDF
              dengan teks yang dapat dibaca sistem ATS. Semua tersimpan per versi.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-slate-200">
              {[
                "Lima template profesional",
                "Live preview A4",
                "PDF dengan teks yang dapat diseleksi",
                "Beberapa versi CV terpisah dari portofolio",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href={user ? "/cv-builder" : "/register"} className="btn mt-8 bg-white text-slate-900 hover:bg-slate-100">
              Coba Career Studio <ArrowRight size={16} />
            </Link>
          </div>
          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-lg font-bold">Nama Mahasiswa</p>
                <p className="text-xs text-slate-500">Web Developer</p>
              </div>
              <span className="badge-green">ATS Ready</span>
            </div>
            {["Professional Summary", "Education", "Experience", "Projects", "Skills"].map(
              (section) => (
                <div key={section} className="mt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    {section}
                  </p>
                  <div className="mt-2 space-y-1.5">
                    <div className="h-2 w-full rounded bg-slate-200" />
                    <div className="h-2 w-11/12 rounded bg-slate-200" />
                    <div className="h-2 w-3/4 rounded bg-slate-200" />
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* STATISTIK ALUMNI / CTA */}
      <section id="kontak" className="bg-slate-50 py-20">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <span className="badge-brand">Hubungi Kami</span>
            <h2 className="section-title mt-4">Ada pertanyaan atau masukan?</h2>
            <p className="section-subtitle">
              Kirim pesan melalui formulir. Pesan akan masuk ke panel admin dan
              ditindaklanjuti oleh pengelola platform.
            </p>
            <div className="mt-8 space-y-4">
              {[
                { icon: GraduationCap, label: "Universitas Paramadina" },
                { icon: Users, label: "Dikelola untuk mahasiswa" },
                { icon: Award, label: "Portofolio dan SKPI terintegrasi" },
                { icon: LayoutGrid, label: "Antarmuka modern dan responsif" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3 text-sm text-slate-600">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm">
                      <Icon size={18} />
                    </span>
                    {item.label}
                  </div>
                );
              })}
            </div>
          </div>
          <ContactForm />
        </div>
      </section>

      <Footer />
    </div>
  );
}
