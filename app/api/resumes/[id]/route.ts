import { NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
  notFound,
} from "@/lib/api";
import {
  RESUME_TEMPLATES,
  normalizeContent,
} from "@/lib/resume";

interface Context {
  params: Promise<{ id: string }>;
}

const TEMPLATE_KEYS = RESUME_TEMPLATES.map((t) => t.key);

export async function GET(_req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await currentUser();
  if (!ctx) return unauthorized();
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const { data, error } = await ctx.supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", ctx.user.id)
    .maybeSingle();

  if (error) return serverError(error, "Gagal memuat CV.");
  if (!data) return notFound("CV tidak ditemukan.");
  return NextResponse.json(data);
}

export async function PUT(req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await currentUser();
  if (!ctx) return unauthorized();
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  try {
    const body = await req.json();
    const supabase = ctx.supabase;
    const userId = ctx.user.id;

    const { data: existing } = await supabase
      .from("resumes")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (!existing) return notFound("CV tidak ditemukan.");

    const makeDefault = Boolean(body.is_default);

    if (makeDefault) {
      await supabase
        .from("resumes")
        .update({ is_default: false })
        .eq("user_id", userId)
        .eq("is_default", true)
        .neq("id", id);
    }

    const update: Record<string, unknown> = {
      title:
        typeof body.title === "string"
          ? body.title.slice(0, 150) || existing.title
          : existing.title,
      template_key: TEMPLATE_KEYS.includes(body.template_key)
        ? body.template_key
        : existing.template_key,
      content: body.content ? normalizeContent(body.content) : existing.content,
    };
    if (typeof body.is_default === "boolean") update.is_default = body.is_default;

    const { data, error } = await supabase
      .from("resumes")
      .update(update)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return serverError(error, "Gagal menyimpan CV.");
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await currentUser();
  if (!ctx) return unauthorized();
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const supabase = ctx.supabase;
  const userId = ctx.user.id;

  const { data: existing } = await supabase
    .from("resumes")
    .select("id,is_default")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!existing) return notFound("CV tidak ditemukan.");

  const { error } = await supabase
    .from("resumes")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return serverError(error, "Gagal menghapus CV.");

  if (existing.is_default) {
    const { data: next } = await supabase
      .from("resumes")
      .select("id")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (next) {
      await supabase.from("resumes").update({ is_default: true }).eq("id", next.id);
    }
  }

  return NextResponse.json({ success: true });
}
