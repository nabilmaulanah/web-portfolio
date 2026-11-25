import { jsPDF } from "jspdf";
import type { ResumeContent, ResumeTemplateKey } from "@/lib/types";
import { RESUME_TEMPLATES } from "@/lib/resume";

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 16;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BOTTOM = PAGE_HEIGHT - MARGIN;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const value = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean;
  const num = parseInt(value, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lines(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "cv";
}

export function exportResumePdf(resume: {
  title: string;
  template_key: ResumeTemplateKey;
  content: ResumeContent;
}) {
  const { content } = resume;
  const template =
    RESUME_TEMPLATES.find((item) => item.key === resume.template_key) ??
    RESUME_TEMPLATES[0];
  const [r, g, b] = hexToRgb(template.accent);

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = MARGIN;

  function ensure(height: number) {
    if (y + height > BOTTOM) {
      doc.addPage();
      y = MARGIN;
    }
  }

  function text(
    value: string,
    size: number,
    options: { bold?: boolean; color?: [number, number, number]; gap?: number } = {}
  ) {
    doc.setFont("helvetica", options.bold ? "bold" : "normal");
    doc.setFontSize(size);
    const [cr, cg, cb] = options.color ?? [30, 41, 59];
    doc.setTextColor(cr, cg, cb);
    const wrapped = doc.splitTextToSize(value, CONTENT_WIDTH) as string[];
    const lineHeight = size * 0.42;
    for (const line of wrapped) {
      ensure(lineHeight + 1);
      doc.text(line, MARGIN, y);
      y += lineHeight;
    }
    y += options.gap ?? 0;
  }

  function sectionTitle(label: string) {
    ensure(10);
    y += 3;
    doc.setDrawColor(r, g, b);
    doc.setLineWidth(0.4);
    doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
    y += 4.5;
    text(label.toUpperCase(), 10, { bold: true, color: [r, g, b], gap: 1 });
  }

  function bulletList(value: string | null | undefined) {
    const items = lines(value);
    for (const item of items) {
      const wrapped = doc.splitTextToSize(item, CONTENT_WIDTH - 4) as string[];
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      wrapped.forEach((line, index) => {
        ensure(5);
        doc.text(index === 0 ? `- ${line}` : `  ${line}`, MARGIN, y);
        y += 4;
      });
    }
  }

  // Header
  text(content.personal.fullName || "Nama Lengkap", 19, { bold: true, color: [15, 23, 42], gap: 0.5 });
  if (content.personal.professionalTitle) {
    text(content.personal.professionalTitle, 11, { color: [r, g, b], gap: 1 });
  }
  const contacts = [
    content.personal.email,
    content.personal.phone,
    content.personal.location,
    content.personal.linkedin,
    content.personal.github,
    content.personal.website,
  ].filter(Boolean);
  if (contacts.length > 0) {
    text(contacts.join("  |  "), 8.5, { color: [71, 85, 105] });
  }

  if (content.summary?.trim()) {
    sectionTitle("Ringkasan Profil");
    text(content.summary, 9.5, { color: [51, 65, 85] });
  }

  if (content.work.length > 0) {
    sectionTitle("Pengalaman Kerja");
    for (const item of content.work) {
      const period = [item.startDate, item.endDate].filter(Boolean).join(" - ");
      text(
        `${item.position || "Posisi"}${item.company ? ` - ${item.company}` : ""}${period ? `  (${period})` : ""}`,
        10,
        { bold: true, gap: 0.5 }
      );
      if (item.location) text(item.location, 8.5, { color: [100, 116, 139] });
      bulletList(item.description);
      bulletList(item.achievements);
      y += 1.5;
    }
  }

  if (content.organizations.length > 0) {
    sectionTitle("Organisasi & Kepemimpinan");
    for (const item of content.organizations) {
      text(
        `${item.position || "Peran"}${item.organization ? ` - ${item.organization}` : ""}${item.period ? `  (${item.period})` : ""}`,
        10,
        { bold: true, gap: 0.5 }
      );
      bulletList(item.description);
      bulletList(item.achievements);
      y += 1.5;
    }
  }

  if (content.projects.length > 0) {
    sectionTitle("Project");
    for (const item of content.projects) {
      text(
        `${item.name || "Project"}${item.role ? ` - ${item.role}` : ""}`,
        10,
        { bold: true, gap: 0.3 }
      );
      if (item.technologies) {
        text(item.technologies, 8.5, { color: [r, g, b] });
      }
      bulletList(item.description);
      if (item.result) text(item.result, 9, { color: [51, 65, 85] });
      if (item.link) text(item.link, 8.5, { color: [100, 116, 139] });
      y += 1.5;
    }
  }

  if (content.education.length > 0) {
    sectionTitle("Pendidikan");
    for (const item of content.education) {
      const period = [item.startYear, item.endYear].filter(Boolean).join(" - ");
      text(
        `${item.institution || "Institusi"}${period ? `  (${period})` : ""}`,
        10,
        { bold: true, gap: 0.3 }
      );
      const detail = [item.degree, item.major].filter(Boolean).join(" · ");
      if (detail || item.gpa) {
        text(`${detail}${item.gpa ? ` · IPK ${item.gpa}` : ""}`, 9, { color: [71, 85, 105] });
      }
      bulletList(item.description);
      y += 1.5;
    }
  }

  if (content.skills.length > 0) {
    sectionTitle("Keahlian");
    for (const group of content.skills) {
      text(`${group.label || "Skill"}: ${group.items}`, 9.5, { color: [51, 65, 85], gap: 0.5 });
    }
  }

  if (content.certificates.length > 0) {
    sectionTitle("Sertifikat & Pelatihan");
    for (const item of content.certificates) {
      text(
        `${item.name}${item.issuer ? ` - ${item.issuer}` : ""}${item.year ? ` (${item.year})` : ""}`,
        9.5,
        { color: [51, 65, 85], gap: 0.5 }
      );
    }
  }

  const additional = [
    ["Bahasa", content.additional.languages],
    ["Penghargaan", content.additional.awards],
    ["Pelatihan", content.additional.trainings],
    ["Lainnya", content.additional.others],
  ].filter(([, value]) => value && value.trim()) as Array<[string, string]>;

  if (additional.length > 0) {
    sectionTitle("Tambahan");
    for (const [label, value] of additional) {
      text(`${label}: ${value}`, 9.5, { color: [51, 65, 85], gap: 0.5 });
    }
  }

  doc.save(`${slugify(resume.title || content.personal.fullName || "cv")}.pdf`);
}
