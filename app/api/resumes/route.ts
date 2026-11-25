import { NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
} from "@/lib/api";
import {
  RESUME_TEMPLATES,
  emptyResumeContent,
  normalizeContent,
  portfolioToResume,
} from "@/lib/resume";

export const dynamic = "force-dynamic";

const TEMPLATE_KEYS = RESUME_TEMPLATES.map((t) => t.key);

export async function GET() {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { data, error } = await ctx.supabase
    .from("resumes")
    .select("*")
    .eq("user_id", ctx.user.id)
    .order("updated_at", { ascending: false });

  if (error) return serverError(error, "Gagal memuat CV.");
  return NextResponse.json(data ?? []);
}

export async function POST(req: Request) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const body = await req.json();
    const supabase = ctx.supabase;
    const userId = ctx.user.id;

    const template = TEMPLATE_KEYS.includes(body.template_key)
      ? body.template_key
      : "ats-classic";

    let content = emptyResumeContent();
    let title = String(body.title ?? "CV Baru").slice(0, 150) || "CV Baru";

    if (body.duplicateOf && isUuid(String(body.duplicateOf))) {
      const { data: source } = await supabase
        .from("resumes")
        .select("*")
        .eq("id", body.duplicateOf)
        .eq("user_id", userId)
        .maybeSingle();

      if (!source) return badRequest("CV sumber tidak ditemukan.");
      content = normalizeContent(source.content);
      title = `${source.title} (Copy)`.slice(0, 150);
    } else if (body.importPortfolio) {
      const [profile, projects, skills, certificates, experiences] =
        await Promise.all([
          supabase.from("profile").select("*").eq("user_id", userId).maybeSingle(),
          supabase.from("project").select("*").eq("user_id", userId),
          supabase.from("skill").select("*").eq("user_id", userId),
          supabase.from("certificate").select("*").eq("user_id", userId),
          supabase.from("experience").select("*").eq("user_id", userId),
        ]);

      content = portfolioToResume({
        user: {
          nama: ctx.user.nama,
          nim: ctx.user.nim,
          prodi: ctx.user.prodi,
          angkatan: ctx.user.angkatan,
          email: ctx.user.email,
        },
        profile: profile.data ?? null,
        projects: projects.data ?? [],
        skills: skills.data ?? [],
        certificates: certificates.data ?? [],
        experiences: experiences.data ?? [],
      });
      if (!body.title) title = "CV dari Portfolio";
    } else if (body.content) {
      content = normalizeContent(body.content);
    }

    const { count } = await supabase
      .from("resumes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);

    const makeDefault = Boolean(body.is_default) || (count ?? 0) === 0;

    if (makeDefault) {
      await supabase
        .from("resumes")
        .update({ is_default: false })
        .eq("user_id", userId)
        .eq("is_default", true);
    }

    const { data, error } = await supabase
      .from("resumes")
      .insert({
        user_id: userId,
        title,
        template_key: template,
        content,
        is_default: makeDefault,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return serverError(error, "Gagal membuat CV.");
  }
}
