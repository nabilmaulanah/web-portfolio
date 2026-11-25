"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import ResumePreview from "@/components/resume/ResumePreview";
import { exportResumePdf } from "@/lib/resume-pdf";
import {
  RESUME_TEMPLATES,
  emptyCertificate,
  emptyEducation,
  emptyOrganization,
  emptyProject,
  emptySkillGroup,
  emptyWork,
} from "@/lib/resume";
import type {
  Resume,
  ResumeContent,
  ResumeTemplateKey,
} from "@/lib/types";

interface Draft {
  id: string;
  title: string;
  template_key: ResumeTemplateKey;
  content: ResumeContent;
}

function toDraft(resume: Resume): Draft {
  return {
    id: resume.id,
    title: resume.title,
    template_key: resume.template_key,
    content: resume.content,
  };
}

function patchItem<T extends { id: string }>(items: T[], id: string, patch: Partial<T>): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function CvBuilderClient() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pane, setPane] = useState<"editor" | "preview">("editor");

  const load = useCallback(async (selectId?: string) => {
    try {
      const res = await fetch("/api/resumes");
      const data: Resume[] = await res.json();
      if (!res.ok) throw new Error((data as unknown as { message?: string }).message ?? "Gagal memuat CV.");
      setResumes(data);
      const target =
        data.find((item) => item.id === selectId) ??
        data.find((item) => item.is_default) ??
        data[0] ??
        null;
      setDraft(target ? toDraft(target) : null);
      setDirty(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat CV.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function select(resume: Resume) {
    if (dirty && !confirm("Perubahan belum disimpan. Pindah CV?")) return;
    setDraft(toDraft(resume));
    setDirty(false);
    setMessage("");
    setError("");
  }

  function edit(updater: (current: Draft) => Draft) {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
  }

  function updateContent(patch: Partial<ResumeContent>) {
    edit((current) => ({
      ...current,
      content: { ...current.content, ...patch },
    }));
  }

  async function create(options: { importPortfolio?: boolean; duplicateOf?: string }) {
    setBusy(options.importPortfolio ? "import" : options.duplicateOf ? "duplicate" : "create");
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          options.importPortfolio
            ? { importPortfolio: true, title: "CV dari Portfolio" }
            : options.duplicateOf
              ? { duplicateOf: options.duplicateOf }
              : { title: "CV Baru", template_key: "ats-classic" }
        ),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Gagal membuat CV.");
      await load(data.id);
      setMessage("CV berhasil dibuat.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat CV.");
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    if (!draft) return;
    setBusy("save");
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/resumes/${draft.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          template_key: draft.template_key,
          content: draft.content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Gagal menyimpan CV.");
      setDirty(false);
      setMessage("CV berhasil disimpan.");
      await load(draft.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan CV.");
    } finally {
      setBusy(null);
    }
  }

  async function makeDefault(id: string) {
    setBusy(`default-${id}`);
    try {
      const res = await fetch(`/api/resumes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_default: true }),
      });
      if (!res.ok) throw new Error("Gagal mengatur CV utama.");
      await load(draft?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengatur CV utama.");
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!confirm("Hapus CV ini? Tindakan tidak dapat dibatalkan.")) return;
    setBusy(`delete-${id}`);
    try {
      const res = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus CV.");
      await load();
      setMessage("CV dihapus.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus CV.");
    } finally {
      setBusy(null);
    }
  }

  function exportPdf() {
    if (!draft) return;
    try {
      exportResumePdf(draft);
    } catch {
      setError("Gagal membuat PDF.");
    }
  }

  const templateName = useMemo(
    () => RESUME_TEMPLATES.find((item) => item.key === draft?.template_key)?.name ?? "",
    [draft?.template_key]
  );

  if (loading) {
    return (
      <div className="flex justify-center py-24 text-slate-400">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Career Studio</h1>
          <p className="text-sm text-slate-500">
            Bangun CV ATS-friendly dari portofolio Anda dalam beberapa menit.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => create({ importPortfolio: true })} disabled={busy !== null} className="btn-secondary btn-sm">
            {busy === "import" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Impor portofolio
          </button>
          <button onClick={() => create({})} disabled={busy !== null} className="btn-primary btn-sm">
            {busy === "create" ? <Loader2 size={14} className="animate-spin" /> : <FilePlus2 size={14} />}
            CV baru
          </button>
        </div>
      </div>

      {message && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={16} /> {message}
          <button onClick={() => setMessage("")} className="ml-auto text-emerald-600"><X size={14} /></button>
        </div>
      )}
      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")} className="ml-auto text-red-500"><X size={14} /></button>
        </div>
      )}

      {resumes.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
            <FileText size={30} />
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-900">Belum ada CV</h2>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            Mulai dari template kosong atau impor data portofolio Anda (profil,
            project, skill, sertifikat, dan pengalaman) secara otomatis.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button onClick={() => create({ importPortfolio: true })} className="btn-primary">
              <Sparkles size={16} /> Impor dari portofolio
            </button>
            <button onClick={() => create({})} className="btn-secondary">
              <FilePlus2 size={16} /> Mulai dari kosong
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Resume list */}
          <aside className="space-y-3">
            <div className="card p-3">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Daftar CV ({resumes.length})
              </p>
              <div className="space-y-1">
                {resumes.map((resume) => {
                  const active = resume.id === draft?.id;
                  const template = RESUME_TEMPLATES.find((item) => item.key === resume.template_key);
                  return (
                    <div
                      key={resume.id}
                      className={`group rounded-xl border p-2.5 transition ${
                        active
                          ? "border-blue-300 bg-blue-50/60"
                          : "border-transparent hover:bg-slate-50"
                      }`}
                    >
                      <button onClick={() => select(resume)} className="w-full text-left">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-800">{resume.title}</p>
                          {resume.is_default && (
                            <span className="badge-blue shrink-0">Utama</span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {template?.name} · {formatDate(resume.updated_at)}
                        </p>
                      </button>
                      <div className="mt-2 flex gap-1">
                        {!resume.is_default && (
                          <button
                            onClick={() => makeDefault(resume.id)}
                            disabled={busy !== null}
                            className="rounded-md p-1 text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                            title="Jadikan CV utama"
                          >
                            {busy === `default-${resume.id}` ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Star size={13} />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => create({ duplicateOf: resume.id })}
                          disabled={busy !== null}
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="Duplikat"
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          onClick={() => remove(resume.id)}
                          disabled={busy !== null}
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Hapus"
                        >
                          {busy === `delete-${resume.id}` ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Editor + preview */}
          {draft && (
            <div>
              <div className="card mb-4 flex flex-wrap items-center gap-3 p-3">
                <input
                  value={draft.title}
                  onChange={(event) => edit((current) => ({ ...current, title: event.target.value }))}
                  className="input max-w-xs flex-1 font-semibold"
                  aria-label="Judul CV"
                />
                <span className="badge-neutral">{templateName}</span>
                {dirty && <span className="badge-amber">Belum disimpan</span>}
                <div className="ml-auto flex flex-wrap gap-2">
                  <button onClick={save} disabled={busy !== null || !dirty} className="btn-primary btn-sm">
                    {busy === "save" ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    Simpan
                  </button>
                  <button onClick={exportPdf} className="btn-secondary btn-sm">
                    <Download size={14} /> PDF
                  </button>
                </div>
              </div>

              <div className="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1 text-sm lg:hidden">
                <button
                  onClick={() => setPane("editor")}
                  className={`flex-1 rounded-md px-3 py-1.5 font-medium ${pane === "editor" ? "bg-white shadow-sm" : "text-slate-500"}`}
                >
                  <Pencil size={13} className="mr-1 inline" /> Editor
                </button>
                <button
                  onClick={() => setPane("preview")}
                  className={`flex-1 rounded-md px-3 py-1.5 font-medium ${pane === "preview" ? "bg-white shadow-sm" : "text-slate-500"}`}
                >
                  <FileText size={13} className="mr-1 inline" /> Preview
                </button>
              </div>

              <div className="grid gap-6 xl:grid-cols-[1fr_460px]">
                <div className={`space-y-4 ${pane === "preview" ? "hidden lg:block" : ""}`}>
                  {/* Template */}
                  <Section title="Template">
                    <div className="grid gap-2 sm:grid-cols-2">
                      {RESUME_TEMPLATES.map((template) => (
                        <button
                          key={template.key}
                          onClick={() =>
                            edit((current) => ({ ...current, template_key: template.key }))
                          }
                          className={`rounded-xl border p-3 text-left transition ${
                            draft.template_key === template.key
                              ? "border-blue-600 bg-blue-50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: template.accent }}
                            />
                            <span className="text-sm font-semibold text-slate-800">
                              {template.name}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">{template.description}</p>
                        </button>
                      ))}
                    </div>
                  </Section>

                  {/* Personal */}
                  <Section title="Data pribadi">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Nama lengkap" value={draft.content.personal.fullName} onChange={(value) => updateContent({ personal: { ...draft.content.personal, fullName: value } })} />
                      <Field label="Jabatan / headline" value={draft.content.personal.professionalTitle} onChange={(value) => updateContent({ personal: { ...draft.content.personal, professionalTitle: value } })} />
                      <Field label="Email" value={draft.content.personal.email} onChange={(value) => updateContent({ personal: { ...draft.content.personal, email: value } })} />
                      <Field label="No. HP" value={draft.content.personal.phone} onChange={(value) => updateContent({ personal: { ...draft.content.personal, phone: value } })} />
                      <Field label="Lokasi" value={draft.content.personal.location} onChange={(value) => updateContent({ personal: { ...draft.content.personal, location: value } })} />
                      <Field label="LinkedIn" value={draft.content.personal.linkedin} onChange={(value) => updateContent({ personal: { ...draft.content.personal, linkedin: value } })} />
                      <Field label="GitHub" value={draft.content.personal.github} onChange={(value) => updateContent({ personal: { ...draft.content.personal, github: value } })} />
                      <Field label="Website" value={draft.content.personal.website} onChange={(value) => updateContent({ personal: { ...draft.content.personal, website: value } })} />
                    </div>
                  </Section>

                  <Section title="Ringkasan profil">
                    <textarea
                      className="textarea"
                      rows={4}
                      value={draft.content.summary}
                      onChange={(event) => updateContent({ summary: event.target.value })}
                      placeholder="Ringkas pengalaman, keahlian, dan tujuan karier (2-4 kalimat)."
                    />
                  </Section>

                  {/* Education */}
                  <Section
                    title="Pendidikan"
                    action={
                      <button onClick={() => updateContent({ education: [...draft.content.education, emptyEducation()] })} className="btn-secondary btn-sm">
                        <Plus size={13} /> Tambah
                      </button>
                    }
                  >
                    {draft.content.education.length === 0 && <EmptyHint text="Belum ada pendidikan." />}
                    {draft.content.education.map((item) => (
                      <ItemCard key={item.id} onRemove={() => updateContent({ education: draft.content.education.filter((row) => row.id !== item.id) })}>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Institusi" value={item.institution} onChange={(value) => updateContent({ education: patchItem(draft.content.education, item.id, { institution: value }) })} />
                          <Field label="Jenjang" value={item.degree} onChange={(value) => updateContent({ education: patchItem(draft.content.education, item.id, { degree: value }) })} />
                          <Field label="Jurusan" value={item.major} onChange={(value) => updateContent({ education: patchItem(draft.content.education, item.id, { major: value }) })} />
                          <Field label="IPK" value={item.gpa} onChange={(value) => updateContent({ education: patchItem(draft.content.education, item.id, { gpa: value }) })} />
                          <Field label="Tahun mulai" value={item.startYear} onChange={(value) => updateContent({ education: patchItem(draft.content.education, item.id, { startYear: value }) })} />
                          <Field label="Tahun selesai" value={item.endYear} onChange={(value) => updateContent({ education: patchItem(draft.content.education, item.id, { endYear: value }) })} />
                        </div>
                        <Field label="Deskripsi" value={item.description} onChange={(value) => updateContent({ education: patchItem(draft.content.education, item.id, { description: value }) })} textarea />
                      </ItemCard>
                    ))}
                  </Section>

                  {/* Work */}
                  <Section
                    title="Pengalaman kerja"
                    action={
                      <button onClick={() => updateContent({ work: [...draft.content.work, emptyWork()] })} className="btn-secondary btn-sm">
                        <Plus size={13} /> Tambah
                      </button>
                    }
                  >
                    {draft.content.work.length === 0 && <EmptyHint text="Belum ada pengalaman kerja." />}
                    {draft.content.work.map((item) => (
                      <ItemCard key={item.id} onRemove={() => updateContent({ work: draft.content.work.filter((row) => row.id !== item.id) })}>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Posisi" value={item.position} onChange={(value) => updateContent({ work: patchItem(draft.content.work, item.id, { position: value }) })} />
                          <Field label="Perusahaan" value={item.company} onChange={(value) => updateContent({ work: patchItem(draft.content.work, item.id, { company: value }) })} />
                          <Field label="Lokasi" value={item.location} onChange={(value) => updateContent({ work: patchItem(draft.content.work, item.id, { location: value }) })} />
                          <Field label="Mulai" value={item.startDate} onChange={(value) => updateContent({ work: patchItem(draft.content.work, item.id, { startDate: value }) })} />
                          <Field label="Selesai" value={item.endDate} onChange={(value) => updateContent({ work: patchItem(draft.content.work, item.id, { endDate: value }) })} />
                        </div>
                        <Field label="Deskripsi (satu poin per baris)" value={item.description} onChange={(value) => updateContent({ work: patchItem(draft.content.work, item.id, { description: value }) })} textarea />
                        <Field label="Pencapaian (satu poin per baris)" value={item.achievements} onChange={(value) => updateContent({ work: patchItem(draft.content.work, item.id, { achievements: value }) })} textarea />
                      </ItemCard>
                    ))}
                  </Section>

                  {/* Organizations */}
                  <Section
                    title="Organisasi & kepemimpinan"
                    action={
                      <button onClick={() => updateContent({ organizations: [...draft.content.organizations, emptyOrganization()] })} className="btn-secondary btn-sm">
                        <Plus size={13} /> Tambah
                      </button>
                    }
                  >
                    {draft.content.organizations.length === 0 && <EmptyHint text="Belum ada organisasi." />}
                    {draft.content.organizations.map((item) => (
                      <ItemCard key={item.id} onRemove={() => updateContent({ organizations: draft.content.organizations.filter((row) => row.id !== item.id) })}>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Organisasi" value={item.organization} onChange={(value) => updateContent({ organizations: patchItem(draft.content.organizations, item.id, { organization: value }) })} />
                          <Field label="Peran" value={item.position} onChange={(value) => updateContent({ organizations: patchItem(draft.content.organizations, item.id, { position: value }) })} />
                          <Field label="Periode" value={item.period} onChange={(value) => updateContent({ organizations: patchItem(draft.content.organizations, item.id, { period: value }) })} />
                        </div>
                        <Field label="Deskripsi" value={item.description} onChange={(value) => updateContent({ organizations: patchItem(draft.content.organizations, item.id, { description: value }) })} textarea />
                        <Field label="Pencapaian" value={item.achievements} onChange={(value) => updateContent({ organizations: patchItem(draft.content.organizations, item.id, { achievements: value }) })} textarea />
                      </ItemCard>
                    ))}
                  </Section>

                  {/* Projects */}
                  <Section
                    title="Project"
                    action={
                      <button onClick={() => updateContent({ projects: [...draft.content.projects, emptyProject()] })} className="btn-secondary btn-sm">
                        <Plus size={13} /> Tambah
                      </button>
                    }
                  >
                    {draft.content.projects.length === 0 && <EmptyHint text="Belum ada project." />}
                    {draft.content.projects.map((item) => (
                      <ItemCard key={item.id} onRemove={() => updateContent({ projects: draft.content.projects.filter((row) => row.id !== item.id) })}>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Nama project" value={item.name} onChange={(value) => updateContent({ projects: patchItem(draft.content.projects, item.id, { name: value }) })} />
                          <Field label="Peran" value={item.role} onChange={(value) => updateContent({ projects: patchItem(draft.content.projects, item.id, { role: value }) })} />
                          <Field label="Teknologi" value={item.technologies} onChange={(value) => updateContent({ projects: patchItem(draft.content.projects, item.id, { technologies: value }) })} />
                          <Field label="Link" value={item.link} onChange={(value) => updateContent({ projects: patchItem(draft.content.projects, item.id, { link: value }) })} />
                        </div>
                        <Field label="Deskripsi" value={item.description} onChange={(value) => updateContent({ projects: patchItem(draft.content.projects, item.id, { description: value }) })} textarea />
                        <Field label="Hasil / dampak" value={item.result} onChange={(value) => updateContent({ projects: patchItem(draft.content.projects, item.id, { result: value }) })} />
                      </ItemCard>
                    ))}
                  </Section>

                  {/* Skills */}
                  <Section
                    title="Keahlian"
                    action={
                      <button onClick={() => updateContent({ skills: [...draft.content.skills, emptySkillGroup()] })} className="btn-secondary btn-sm">
                        <Plus size={13} /> Tambah
                      </button>
                    }
                  >
                    {draft.content.skills.length === 0 && <EmptyHint text="Belum ada skill." />}
                    {draft.content.skills.map((item) => (
                      <ItemCard key={item.id} onRemove={() => updateContent({ skills: draft.content.skills.filter((row) => row.id !== item.id) })}>
                        <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
                          <Field label="Kategori" value={item.label} onChange={(value) => updateContent({ skills: patchItem(draft.content.skills, item.id, { label: value }) })} />
                          <Field label="Daftar skill (pisahkan dengan koma)" value={item.items} onChange={(value) => updateContent({ skills: patchItem(draft.content.skills, item.id, { items: value }) })} />
                        </div>
                      </ItemCard>
                    ))}
                  </Section>

                  {/* Certificates */}
                  <Section
                    title="Sertifikat"
                    action={
                      <button onClick={() => updateContent({ certificates: [...draft.content.certificates, emptyCertificate()] })} className="btn-secondary btn-sm">
                        <Plus size={13} /> Tambah
                      </button>
                    }
                  >
                    {draft.content.certificates.length === 0 && <EmptyHint text="Belum ada sertifikat." />}
                    {draft.content.certificates.map((item) => (
                      <ItemCard key={item.id} onRemove={() => updateContent({ certificates: draft.content.certificates.filter((row) => row.id !== item.id) })}>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <Field label="Nama" value={item.name} onChange={(value) => updateContent({ certificates: patchItem(draft.content.certificates, item.id, { name: value }) })} />
                          <Field label="Penerbit" value={item.issuer} onChange={(value) => updateContent({ certificates: patchItem(draft.content.certificates, item.id, { issuer: value }) })} />
                          <Field label="Tahun" value={item.year} onChange={(value) => updateContent({ certificates: patchItem(draft.content.certificates, item.id, { year: value }) })} />
                        </div>
                      </ItemCard>
                    ))}
                  </Section>

                  <Section title="Tambahan">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Bahasa" value={draft.content.additional.languages} onChange={(value) => updateContent({ additional: { ...draft.content.additional, languages: value } })} />
                      <Field label="Penghargaan" value={draft.content.additional.awards} onChange={(value) => updateContent({ additional: { ...draft.content.additional, awards: value } })} />
                      <Field label="Pelatihan" value={draft.content.additional.trainings} onChange={(value) => updateContent({ additional: { ...draft.content.additional, trainings: value } })} />
                      <Field label="Lainnya" value={draft.content.additional.others} onChange={(value) => updateContent({ additional: { ...draft.content.additional, others: value } })} />
                    </div>
                  </Section>
                </div>

                <div className={pane === "editor" ? "hidden xl:block" : ""}>
                  <div className="sticky top-6">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Preview</p>
                      <p className="text-xs text-slate-400">A4 · {templateName}</p>
                    </div>
                    <div className="max-h-[calc(100vh-8rem)] overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-3">
                      <ResumePreview
                        content={draft.content}
                        templateKey={draft.template_key}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function ItemCard({
  children,
  onRemove,
}: {
  children: React.ReactNode;
  onRemove: () => void;
}) {
  return (
    <div className="relative space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <button
        onClick={onRemove}
        className="absolute right-2 top-2 rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
        aria-label="Hapus item"
      >
        <Trash2 size={14} />
      </button>
      {children}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      {textarea ? (
        <textarea
          className="textarea"
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className="input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return <p className="text-sm text-slate-400">{text}</p>;
}
