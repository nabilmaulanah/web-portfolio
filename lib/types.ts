export type UserRole = "student" | "admin";
export type Visibility = "Public" | "Private";

export interface Profile {
  id?: string;
  user_id?: string;
  foto: string | null;
  bio: string | null;
  alamat: string | null;
  no_hp: string | null;
  linkedin: string | null;
  github: string | null;
  website: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface AppUser {
  id: string;
  nama: string;
  nim: string;
  prodi: string;
  angkatan: number;
  email: string;
  role: UserRole;
  visibility: Visibility;
  created_at?: string;
  updated_at?: string;
  profile: Profile | null;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  github: string | null;
  demo: string | null;
  image: string | null;
  tech_stack: string | null;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: string;
  user_id: string;
  category: string;
  nama_skill: string;
  level_skill: string | null;
  created_at?: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  title: string;
  issuer: string;
  year: string;
  image: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Experience {
  id: string;
  user_id: string;
  jabatan: string;
  organisasi: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  created_at?: string;
  updated_at?: string;
}

export type ConnectionStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface UserConnection {
  id: string;
  requester_id: string;
  receiver_id: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface SKPI {
  id: string;
  user_id: string;
  status: "MENUNGGU" | "DIPROSES" | "DISETUJUI" | "DITOLAK";
  file_pdf: string | null;
  catatan: string | null;
  created_at: string;
  updated_at: string;
}

/* ----------------------------- Resume / CV ----------------------------- */

export interface ResumeLink {
  label: string;
  url: string;
}

export interface ResumePersonal {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
}

export interface ResumeEducation {
  id: string;
  institution: string;
  degree: string;
  major: string;
  startYear: string;
  endYear: string;
  gpa: string;
  description: string;
}

export interface ResumeExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  achievements: string;
}

export interface ResumeOrganizationItem {
  id: string;
  organization: string;
  position: string;
  period: string;
  description: string;
  achievements: string;
}

export interface ResumeProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string;
  role: string;
  result: string;
  link: string;
}

export interface ResumeSkillGroup {
  id: string;
  label: string;
  items: string;
}

export interface ResumeCertificateItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ResumeAdditional {
  languages: string;
  awards: string;
  trainings: string;
  others: string;
}

export type ResumeTemplateKey =
  | "ats-classic"
  | "modern-professional"
  | "executive"
  | "creative-minimal"
  | "developer-tech";

export interface ResumeContent {
  personal: ResumePersonal;
  summary: string;
  education: ResumeEducation[];
  work: ResumeExperienceItem[];
  organizations: ResumeOrganizationItem[];
  projects: ResumeProjectItem[];
  skills: ResumeSkillGroup[];
  certificates: ResumeCertificateItem[];
  additional: ResumeAdditional;
}

export interface Resume {
  id: string;
  user_id: string;
  title: string;
  template_key: ResumeTemplateKey;
  content: ResumeContent;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}
