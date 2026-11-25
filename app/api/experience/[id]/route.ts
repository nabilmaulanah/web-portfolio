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
      .from("experience")
      .update({
        jabatan: String(body.jabatan ?? "").trim(),
        organisasi: String(body.organisasi ?? "").trim(),
        description: body.description ? String(body.description) : null,
        start_date: String(body.startDate ?? ""),
        end_date: body.endDate ? String(body.endDate) : null,
      })
      .eq("id", id)
      .eq("user_id", ctx.user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return serverError(error, "Gagal update pengalaman.");
  }
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { error } = await ctx.supabase
    .from("experience")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.user.id);

  if (error) return serverError(error, "Gagal menghapus pengalaman.");
  return NextResponse.json({ success: true });
}
