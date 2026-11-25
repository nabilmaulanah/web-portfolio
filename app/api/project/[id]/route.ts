import { NextRequest, NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
  notFound,
} from "@/lib/api";
import { uploadImage } from "@/lib/storage";

interface Context {
  params: Promise<{ id: string }>;
}

export async function PUT(req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const formData = await req.formData();
    const isAdmin = ctx.user.role === "admin";

    const { data: existing } = await ctx.supabase
      .from("project")
      .select("id,user_id,image")
      .eq("id", id)
      .maybeSingle();

    if (!existing || (!isAdmin && existing.user_id !== ctx.user.id)) {
      return notFound("Project tidak ditemukan.");
    }

    let image = String(formData.get("image") ?? existing.image ?? "").trim();
    const file = formData.get("image");
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImage(ctx.supabase, "project-images", ctx.user.id, file);
      image = uploaded.url;
    }

    const { data, error } = await ctx.supabase
      .from("project")
      .update({
        title: String(formData.get("title") ?? "").trim(),
        description: String(formData.get("description") ?? "") || null,
        github: String(formData.get("github") ?? "") || null,
        demo: String(formData.get("demo") ?? "") || null,
        tech_stack: String(formData.get("tech_stack") ?? "") || null,
        status: String(formData.get("status") ?? "Progress"),
        image: image || null,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, project: data });
  } catch (error) {
    return serverError(error, "Gagal update project.");
  }
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { error } = await ctx.supabase
    .from("project")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.user.id);

  if (error) return serverError(error, "Gagal menghapus project.");
  return NextResponse.json({ success: true });
}
