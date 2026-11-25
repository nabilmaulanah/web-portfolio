import { NextResponse } from "next/server";
import { currentUser, unauthorized, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { supabase, user } = ctx;

  try {
    const [
      projects,
      skills,
      certificates,
      experiences,
      connections,
      unread,
      skpi,
    ] = await Promise.all([
      supabase.from("project").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("skill").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("certificate").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("experience").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase
        .from("user_connections")
        .select("id", { count: "exact", head: true })
        .eq("status", "accepted")
        .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
      supabase.from("skpi").select("*").eq("user_id", user.id).maybeSingle(),
    ]);

    return NextResponse.json({
      ...user,
      _count: {
        project: projects.count ?? 0,
        skill: skills.count ?? 0,
        certificate: certificates.count ?? 0,
        experience: experiences.count ?? 0,
      },
      connections: connections.count ?? 0,
      unreadNotifications: unread.count ?? 0,
      skpi: skpi.data ?? null,
    });
  } catch (error) {
    return serverError(error, "Gagal memuat dashboard.");
  }
}
