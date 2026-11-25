import { NextResponse } from "next/server";
import { currentUser, unauthorized, serverError, isUuid, badRequest } from "@/lib/api";

interface Context {
  params: Promise<{ id: string }>;
}

export async function PATCH(_req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await currentUser();
  if (!ctx) return unauthorized();
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const { error } = await ctx.supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("user_id", ctx.user.id);

  if (error) return serverError(error, "Gagal menandai notifikasi.");
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await currentUser();
  if (!ctx) return unauthorized();
  if (!isUuid(id)) return badRequest("ID tidak valid.");

  const { error } = await ctx.supabase
    .from("notifications")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.user.id);

  if (error) return serverError(error, "Gagal menghapus notifikasi.");
  return NextResponse.json({ success: true });
}
