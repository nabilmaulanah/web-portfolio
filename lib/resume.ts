import type {
  AppUser,
  Certificate,
  Experience,
  Project,
  ResumeContent,
  ResumeSkillGroup,
  Skill,
} from "@/lib/types";

export const RESUME_TEMPLATES = [
  {
    key: "ats-classic",
    name: "ATS Classic",
    description: "Satu kolom, minimalis, paling aman untuk ATS.",
    accent: "#1f2937",
    atsFriendly: true,
  },
  {
    key: "modern-professional",
    name: "Modern Professional",
    description: "Bersih dan modern, cocok untuk fresh graduate.",
    accent: "#1d4ed8",
    atsFriendly: true,
  },
  {
    key: "executive",
    name: "Executive",
    description: "Hierarki kuat untuk kandidat berpengalaman.",
    accent: "#0f172a",
    atsFriendly: true,
  },
  {
    key: "creative-minimal",
    name: "Creative Minimal",
    description: "Ekspresif namun tetap rapi dan mudah dibaca.",
    accent: "#7c3aed",
    atsFriendly: true,
  },
  {
    key: "developer-tech",
    name: "Developer / Tech",
    description: "Menonjolkan skill teknis dan project.",
    accent: "#0f766e",
    atsFriendly: true,
  },
] as const;

export type ResumeTemplate = (typeof RESUME_TEMPLATES)[number];

function uid(): string {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

export function emptyResumeContent(): ResumeContent {
  return {
    personal: {
      fullName: "",
      professionalTitle: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      website: "",
    },
    summary: "",
    education: [],
    work: [],
    organizations: [],
    projects: [],
    skills: [],
    certificates: [],
    additional: {
      languages: "",
      awards: "",
      trainings: "",
      others: "",
    },
  };
}

export function emptyEducation() {
  return {
    id: uid(),
    institution: "",
    degree: "",
    major: "",
    startYear: "",
    endYear: "",
    gpa: "",
    description: "",
  };
}

export function emptyWork() {
  return {
    id: uid(),
    company: "",
    position: "",
    location: "",
    startDate: "",
    endDate: "",
    description: "",
    achievements: "",
  };
}

export function emptyOrganization() {
  return {
    id: uid(),
    organization: "",
    position: "",
    period: "",
    description: "",
    achievements: "",
  };
}

export function emptyProject() {
  return {
    id: uid(),
    name: "",
    description: "",
    technologies: "",
    role: "",
    result: "",
    link: "",
  };
}

export function emptySkillGroup() {
  return { id: uid(), label: "", items: "" };
}

export function emptyCertificate() {
  return { id: uid(), name: "", issuer: "", year: "" };
}

interface PortfolioPayload {
  user: Pick<AppUser, "nama" | "nim" | "prodi" | "angkatan" | "email">;
  profile: {
    foto?: string | null;
    bio?: string | null;
    alamat?: string | null;
    no_hp?: string | null;
    linkedin?: string | null;
    github?: string | null;
    website?: string | null;
  } | null;
  projects: Project[];
  skills: Skill[];
  certificates: Certificate[];
  experiences: Experience[];
}

export function portfolioToResume(data: PortfolioPayload): ResumeContent {
  const groups = new Map<string, string[]>();
  for (const skill of data.skills) {
    const key = skill.category || "Technical Skills";
    groups.set(key, [...(groups.get(key) ?? []), skill.nama_skill]);
  }
  const skills: ResumeSkillGroup[] = Array.from(groups.entries()).map(
    ([label, items], index) => ({
      id: `${index}-${label}`,
      label,
      items: items.join(", "),
    })
  );

  return {
    personal: {
      fullName: data.user.nama ?? "",
      professionalTitle: `Mahasiswa ${data.user.prodi ?? ""}`.trim(),
      email: data.user.email ?? "",
      phone: data.profile?.no_hp ?? "",
      location: data.profile?.alamat ?? "",
      linkedin: data.profile?.linkedin ?? "",
      github: data.profile?.github ?? "",
      website: data.profile?.website ?? "",
    },
    summary: data.profile?.bio ?? "",
    education: [
      {
        id: uid(),
        institution: "Universitas Paramadina",
        degree: "S1",
        major: data.user.prodi ?? "",
        startYear: "",
        endYear: String(data.user.angkatan || ""),
        gpa: "",
        description: "",
      },
    ],
    work: [],
    organizations: data.experiences.map((exp) => ({
      id: exp.id,
      organization: exp.organisasi,
      position: exp.jabatan,
      period: `${exp.start_date ?? ""} - ${exp.end_date ?? "Sekarang"}`,
      description: exp.description ?? "",
      achievements: "",
    })),
    projects: data.projects.map((project) => ({
      id: project.id,
      name: project.title,
      description: project.description ?? "",
      technologies: project.tech_stack ?? "",
      role: "",
      result: "",
      link: project.demo || project.github || "",
    })),
    skills,
    certificates: data.certificates.map((cert) => ({
      id: cert.id,
      name: cert.title,
      issuer: cert.issuer,
      year: cert.year,
    })),
    additional: {
      languages: "",
      awards: "",
      trainings: "",
      others: "",
    },
  };
}

export function normalizeContent(input: unknown): ResumeContent {
  const base = emptyResumeContent();
  if (!input || typeof input !== "object") return base;
  const raw = input as Record<string, unknown>;
  const asArray = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
  return {
    personal: { ...base.personal, ...((raw.personal as object) ?? {}) },
    summary: typeof raw.summary === "string" ? raw.summary : "",
    education: asArray<ResumeContent["education"][number]>(raw.education),
    work: asArray<ResumeContent["work"][number]>(raw.work),
    organizations: asArray<ResumeContent["organizations"][number]>(raw.organizations),
    projects: asArray<ResumeContent["projects"][number]>(raw.projects),
    skills: asArray<ResumeContent["skills"][number]>(raw.skills),
    certificates: asArray<ResumeContent["certificates"][number]>(raw.certificates),
    additional: { ...base.additional, ...((raw.additional as object) ?? {}) },
  };
}
