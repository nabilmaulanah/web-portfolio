"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  UserCheck,
  UserPlus,
} from "lucide-react";
import type { UserConnection } from "@/lib/types";

interface Skill {
  id: string;
  nama_skill: string;
  category: string;
  level_skill: string | null;
}

interface Project {
  id: string;
  title: string;
  description: string | null;
  github: string | null;
  demo: string | null;
  image: string | null;
  tech_stack: string | null;
}

interface Certificate {
  id: string;
  title: string;
  issuer: string;
  year: string;
  image: string | null;
}

interface Experience {
  id: string;
  jabatan: string;
  organisasi: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
}

interface PortfolioData {
  id: string;
  nama: string;
  nim: string;
  prodi: string;
  angkatan: number;
  email: string;
  visibility: string;
  profile: {
    foto: string | null;
    bio: string | null;
    alamat: string | null;
    no_hp: string | null;
    linkedin: string | null;
    github: string | null;
    website: string | null;
  } | null;
  skill: Skill[];
  project: Project[];
  certificate: Certificate[];
  experience: Experience[];
  connection: UserConnection | null;
}

export default function PortfolioDetail({
  id,
  viewerId,
}: {
  id: string;
  viewerId: string | null;
}) {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [privateError, setPrivateError] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/portfolio/${id}`);
      const result = await res.json();
      if (res.status === 403 && result.private) {
        setPrivateError(true);
        return;
      }
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok) throw new Error(result.message ?? "Gagal memuat portofolio.");
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat portofolio.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function connect() {
    setActing(true);
    setError("");
    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: id }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal mengirim permintaan.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim permintaan.");
    } finally {
      setActing(false);
    }
  }

  async function respond(action: "accept" | "reject") {
    if (!data?.connection) return;
    setActing(true);
    setError("");
    try {
      const res = await fetch(`/api/connections/${data.connection.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal memproses.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses.");
    } finally {
      setActing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24 text-slate-400">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  if (privateError || notFound || !data) {
    return (
      <div className="card mx-auto max-w-md p-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <Lock size={26} />
        </span>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          {privateError ? "Portofolio privat" : "Portofolio tidak ditemukan"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {privateError
            ? "Pemilik portofolio membatasi akses untuk publik."
            : "Tautan mungkin salah atau data sudah dihapus."}
        </p>
        <Link href="/portfolio" className="btn-secondary mx-auto mt-6">
          Kembali ke pencarian
        </Link>
      </div>
    );
  }

  const initials = data.nama
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const skillsByCategory = data.skill.reduce<Record<string, Skill[]>>((acc, skill) => {
    const key = skill.category || "Lainnya";
    acc[key] = acc[key] ?? [];
    acc[key].push(skill);
    return acc;
  }, {});

  const status = data.connection?.status;
  const isSelf = viewerId === data.id;

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <section className="card overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-800 via-blue-600 to-sky-500" />
        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              {data.profile?.foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.profile.foto}
                  alt={data.nama}
                  className="h-28 w-28 rounded-2xl border-4 border-white object-cover shadow-lg"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700 shadow-lg">
                  {initials || "?"}
                </div>
              )}
              <div className="pb-1">
                <h1 className="text-2xl font-bold text-slate-900">{data.nama}</h1>
                <p className="text-sm text-slate-500">
                  {data.prodi} · Angkatan {data.angkatan}
                </p>
              </div>
            </div>

            <div className="pb-1">
              {isSelf ? (
                <Link href="/profile" className="btn-secondary btn-sm">Edit profil</Link>
              ) : !viewerId ? (
                <Link href={`/login?redirect=/portfolio/${data.id}`} className="btn-primary btn-sm">
                  <UserPlus size={14} /> Masuk untuk terhubung
                </Link>
              ) : status === "accepted" ? (
                <span className="btn-secondary btn-sm cursor-default text-emerald-700">
                  <UserCheck size={14} /> Terhubung
                </span>
              ) : status === "pending" && data.connection?.requester_id === viewerId ? (
                <span className="btn-secondary btn-sm cursor-default">Menunggu konfirmasi</span>
              ) : status === "pending" ? (
                <div className="flex gap-2">
                  <button onClick={() => respond("accept")} disabled={acting} className="btn-primary btn-sm">
                    Terima koneksi
                  </button>
                  <button onClick={() => respond("reject")} disabled={acting} className="btn-secondary btn-sm">
                    Tolak
                  </button>
                </div>
              ) : (
                <button onClick={connect} disabled={acting} className="btn-primary btn-sm">
                  {acting ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                  Hubungkan
                </button>
              )}
            </div>
          </div>

          {data.profile?.bio && (
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-600">
              {data.profile.bio}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
            {data.profile?.alamat && (
              <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {data.profile.alamat}</span>
            )}
            {data.profile?.no_hp && viewerId && (
              <span className="inline-flex items-center gap-1.5"><Phone size={14} /> {data.profile.no_hp}</span>
            )}
            {data.profile?.linkedin && (
              <a href={data.profile.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-blue-700">
                <Globe size={14} /> LinkedIn
              </a>
            )}
            {data.profile?.github && (
              <a href={data.profile.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-blue-700">
                <Code2 size={14} /> GitHub
              </a>
            )}
            {data.profile?.website && (
              <a href={data.profile.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-blue-700">
                <Globe size={14} /> Website
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Project</h2>
            {data.project.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada project.</p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {data.project.map((project) => (
                  <article key={project.id} className="rounded-xl border border-slate-200 p-4">
                    {project.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.image} alt={project.title} className="mb-3 h-36 w-full rounded-lg object-cover" />
                    )}
                    <h3 className="font-semibold text-slate-900">{project.title}</h3>
                    {project.description && (
                      <p className="mt-1 line-clamp-3 text-sm text-slate-500">{project.description}</p>
                    )}
                    {project.tech_stack && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {project.tech_stack.split(",").map((tech) => (
                          <span key={tech} className="badge-neutral">{tech.trim()}</span>
                        ))}
                      </div>
                    )}
                    <div className="mt-3 flex gap-3 text-xs font-semibold text-blue-700">
                      {project.github && (
                        <a href={project.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
                          <Code2 size={12} /> Repo
                        </a>
                      )}
                      {project.demo && (
                        <a href={project.demo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
                          <ExternalLink size={12} /> Demo
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Pengalaman</h2>
            {data.experience.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada pengalaman.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {data.experience.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <Briefcase size={16} />
                    </span>
                    <div>
                      <p className="font-medium text-slate-900">{item.jabatan}</p>
                      <p className="text-sm text-slate-500">
                        {item.organisasi} · {item.start_date} – {item.end_date || "Sekarang"}
                      </p>
                      {item.description && (
                        <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Skill</h2>
            {Object.keys(skillsByCategory).length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada skill.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {Object.entries(skillsByCategory).map(([category, skills]) => (
                  <div key={category}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{category}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {skills.map((skill) => (
                        <span key={skill.id} className="badge-blue">{skill.nama_skill}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Sertifikat</h2>
            {data.certificate.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada sertifikat.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {data.certificate.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                      <Award size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.issuer} · {item.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Kontak</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              {viewerId ? (
                <>
                  <p className="inline-flex items-center gap-2 break-all"><Mail size={14} /> {data.email}</p>
                  {data.profile?.no_hp && (
                    <p className="inline-flex items-center gap-2"><Phone size={14} /> {data.profile.no_hp}</p>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-400">Masuk untuk melihat detail kontak.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
