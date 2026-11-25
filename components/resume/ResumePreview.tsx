import type { ResumeContent, ResumeTemplateKey } from "@/lib/types";

interface TemplateConfig {
  accent: string;
  header: "left" | "centered" | "banner" | "accent-bar";
  serif?: boolean;
  order: Array<
    | "summary"
    | "work"
    | "organizations"
    | "projects"
    | "education"
    | "skills"
    | "certificates"
    | "additional"
  >;
}

const CONFIG: Record<ResumeTemplateKey, TemplateConfig> = {
  "ats-classic": {
    accent: "#1f2937",
    header: "left",
    order: ["summary", "work", "organizations", "projects", "education", "skills", "certificates", "additional"],
  },
  "modern-professional": {
    accent: "#1d4ed8",
    header: "banner",
    order: ["summary", "work", "projects", "education", "organizations", "skills", "certificates", "additional"],
  },
  executive: {
    accent: "#0f172a",
    header: "centered",
    serif: true,
    order: ["summary", "work", "education", "organizations", "skills", "certificates", "projects", "additional"],
  },
  "creative-minimal": {
    accent: "#7c3aed",
    header: "accent-bar",
    order: ["summary", "skills", "projects", "work", "organizations", "education", "certificates", "additional"],
  },
  "developer-tech": {
    accent: "#0f766e",
    header: "left",
    order: ["summary", "skills", "projects", "work", "education", "organizations", "certificates", "additional"],
  },
};

function lines(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function contactItems(content: ResumeContent): string[] {
  const p = content.personal;
  return [p.email, p.phone, p.location, p.linkedin, p.github, p.website].filter(
    (item): item is string => Boolean(item && item.trim())
  );
}

export default function ResumePreview({
  content,
  templateKey,
}: {
  content: ResumeContent;
  templateKey: ResumeTemplateKey;
}) {
  const config = CONFIG[templateKey] ?? CONFIG["ats-classic"];
  const contacts = contactItems(content);

  const header = (
    <header
      className={
        config.header === "banner"
          ? "-mx-8 -mt-8 mb-5 px-8 py-6 text-white"
          : config.header === "centered"
            ? "mb-4 border-b pb-3 text-center"
            : "mb-4"
      }
      style={
        config.header === "banner"
          ? { backgroundColor: config.accent }
          : config.header === "accent-bar"
            ? { borderLeft: `4px solid ${config.accent}`, paddingLeft: "0.75rem" }
            : config.header === "centered"
              ? { borderColor: config.accent }
              : undefined
      }
    >
      <h1
        className={`font-bold leading-tight ${
          config.header === "centered"
            ? "text-xl uppercase tracking-[0.18em]"
            : "text-2xl"
        }`}
        style={config.header === "banner" ? { color: "#fff" } : { color: "#0f172a" }}
      >
        {content.personal.fullName || "Nama Lengkap"}
      </h1>
      {content.personal.professionalTitle && (
        <p
          className="mt-0.5 text-sm font-medium"
          style={{ color: config.header === "banner" ? "rgba(255,255,255,0.85)" : config.accent }}
        >
          {content.personal.professionalTitle}
        </p>
      )}
      {contacts.length > 0 && (
        <p
          className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] ${
            config.header === "centered" ? "justify-center" : ""
          }`}
          style={{ color: config.header === "banner" ? "rgba(255,255,255,0.9)" : "#475569" }}
        >
          {contacts.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </p>
      )}
    </header>
  );

  const sectionTitle = (label: string) => (
    <h2
      className="mb-1.5 border-b pb-0.5 text-[10px] font-bold uppercase tracking-[0.12em]"
      style={{ color: config.accent, borderColor: config.accent }}
    >
      {label}
    </h2>
  );

  const bullets = (value: string | null | undefined) => {
    const items = lines(value);
    if (items.length === 0) return null;
    return (
      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10.5px] leading-snug text-slate-700">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    );
  };

  const blocks: Record<string, React.ReactNode> = {
    summary: content.summary?.trim() ? (
      <section key="summary" className="mb-3">
        {sectionTitle("Ringkasan Profil")}
        <p className="text-[10.5px] leading-snug text-slate-700">{content.summary}</p>
      </section>
    ) : null,

    work: content.work.length > 0 ? (
      <section key="work" className="mb-3">
        {sectionTitle("Pengalaman Kerja")}
        <div className="space-y-2">
          {content.work.map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-900">
                  {item.position || "Posisi"}
                  {item.company && <span className="font-normal text-slate-600"> — {item.company}</span>}
                </p>
                <p className="shrink-0 text-[9.5px] text-slate-500">
                  {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                </p>
              </div>
              {item.location && <p className="text-[9.5px] text-slate-500">{item.location}</p>}
              {bullets(item.description)}
              {bullets(item.achievements)}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    organizations: content.organizations.length > 0 ? (
      <section key="organizations" className="mb-3">
        {sectionTitle("Organisasi & Kepemimpinan")}
        <div className="space-y-2">
          {content.organizations.map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-900">
                  {item.position || "Peran"}
                  {item.organization && <span className="font-normal text-slate-600"> — {item.organization}</span>}
                </p>
                <p className="shrink-0 text-[9.5px] text-slate-500">{item.period}</p>
              </div>
              {bullets(item.description)}
              {bullets(item.achievements)}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    projects: content.projects.length > 0 ? (
      <section key="projects" className="mb-3">
        {sectionTitle("Project")}
        <div className="space-y-2">
          {content.projects.map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-900">{item.name || "Project"}</p>
                {item.role && <p className="shrink-0 text-[9.5px] text-slate-500">{item.role}</p>}
              </div>
              {item.technologies && (
                <p className="text-[9.5px] font-medium" style={{ color: config.accent }}>
                  {item.technologies}
                </p>
              )}
              {bullets(item.description)}
              {item.result && <p className="mt-0.5 text-[10px] text-slate-600">{item.result}</p>}
              {item.link && <p className="text-[9px] text-slate-500">{item.link}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    education: content.education.length > 0 ? (
      <section key="education" className="mb-3">
        {sectionTitle("Pendidikan")}
        <div className="space-y-2">
          {content.education.map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-900">{item.institution || "Institusi"}</p>
                <p className="shrink-0 text-[9.5px] text-slate-500">
                  {[item.startYear, item.endYear].filter(Boolean).join(" – ")}
                </p>
              </div>
              <p className="text-[10px] text-slate-600">
                {[item.degree, item.major].filter(Boolean).join(" · ")}
                {item.gpa && ` · IPK ${item.gpa}`}
              </p>
              {bullets(item.description)}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    skills: content.skills.length > 0 ? (
      <section key="skills" className="mb-3">
        {sectionTitle("Keahlian")}
        <div className="space-y-1">
          {content.skills.map((group) => (
            <p key={group.id} className="text-[10.5px] leading-snug text-slate-700">
              <span className="font-semibold text-slate-900">{group.label || "Skill"}: </span>
              {group.items}
            </p>
          ))}
        </div>
      </section>
    ) : null,

    certificates: content.certificates.length > 0 ? (
      <section key="certificates" className="mb-3">
        {sectionTitle("Sertifikat & Pelatihan")}
        <div className="space-y-1">
          {content.certificates.map((item) => (
            <div key={item.id} className="flex items-baseline justify-between gap-2 text-[10.5px] text-slate-700">
              <span>
                <span className="font-medium text-slate-900">{item.name}</span>
                {item.issuer && ` — ${item.issuer}`}
              </span>
              <span className="shrink-0 text-[9.5px] text-slate-500">{item.year}</span>
            </div>
          ))}
        </div>
      </section>
    ) : null,

    additional: (() => {
      const entries = [
        ["Bahasa", content.additional.languages],
        ["Penghargaan", content.additional.awards],
        ["Pelatihan", content.additional.trainings],
        ["Lainnya", content.additional.others],
      ].filter(([, value]) => value && value.trim());
      if (entries.length === 0) return null;
      return (
        <section key="additional" className="mb-1">
          {sectionTitle("Tambahan")}
          <div className="space-y-1">
            {entries.map(([label, value]) => (
              <p key={label} className="text-[10.5px] leading-snug text-slate-700">
                <span className="font-semibold text-slate-900">{label}: </span>
                {value}
              </p>
            ))}
          </div>
        </section>
      );
    })(),
  };

  return (
    <div
      className={`mx-auto w-full max-w-[794px] bg-white px-8 py-8 shadow-sm ${
        config.serif ? "font-serif" : "font-sans"
      }`}
      style={{ color: "#1e293b" }}
    >
      {header}
      {config.order.map((key) => blocks[key] ?? null)}
    </div>
  );
}
