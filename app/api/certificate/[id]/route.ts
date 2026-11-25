import { NextRequest, NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
} from "@/lib/api";

interface Context {
  params: Promise<{ id: string }>;
}

export async function PUT(req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const body = await req.json();
    const { data, error } = await ctx.supabase
      .from("certificate")
      .update({
        title: String(body.title ?? "").trim(),
        issuer: String(body.issuer ?? "").trim(),
        year: String(body.year ?? "").trim(),
        image: body.image ? String(body.image) : null,
      })
      .eq("id", id)
      .eq("user_id", ctx.user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return serverError(error, "Gagal update sertifikat.");
  }
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { error } = await ctx.supabase
    .from("certificate")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.user.id);

  if (error) return serverError(error, "Gagal menghapus sertifikat.");
  return NextResponse.json({ success: true });
}
