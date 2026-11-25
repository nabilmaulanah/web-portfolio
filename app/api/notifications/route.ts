import { NextResponse } from "next/server";
import { currentUser, unauthorized, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const limit = Math.min(
    50,
    Math.max(1, Number(new URL(req.url).searchParams.get("limit") ?? 20) || 20)
  );

  const { data, error } = await ctx.supabase
    .from("notifications")
    .select("*")
    .eq("user_id", ctx.user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return serverError(error, "Gagal memuat notifikasi.");

  const { count } = await ctx.supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", ctx.user.id)
    .eq("is_read", false);

  return NextResponse.json({ data: data ?? [], unread: count ?? 0 });
}

export async function POST() {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { error } = await ctx.supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", ctx.user.id)
    .eq("is_read", false);

  if (error) return serverError(error, "Gagal menandai notifikasi.");
  return NextResponse.json({ success: true });
}
