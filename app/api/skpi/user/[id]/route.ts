import { NextResponse } from "next/server";
import { currentUser, unauthorized, forbidden, notFound, isUuid } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const isAdmin = ctx.user.role === "admin";
  const targetId = isUuid(id) ? id : ctx.user.id;

  if (!isAdmin && targetId !== ctx.user.id) return forbidden();

  const { data: skpi } = await ctx.supabase
    .from("skpi")
    .select("*")
    .eq("user_id", targetId)
    .maybeSingle();

  if (!skpi) return notFound("Pengajuan SKPI belum ada.");

  const [user, profile, projects, skills, certificates, experiences] =
    await Promise.all([
      ctx.supabase.from("user_pengguna").select("id,nama,nim,prodi,angkatan,email").eq("id", targetId).maybeSingle(),
      ctx.supabase.from("profile").select("*").eq("user_id", targetId).maybeSingle(),
      ctx.supabase.from("project").select("*").eq("user_id", targetId),
      ctx.supabase.from("skill").select("*").eq("user_id", targetId),
      ctx.supabase.from("certificate").select("*").eq("user_id", targetId),
      ctx.supabase.from("experience").select("*").eq("user_id", targetId),
    ]);

  return NextResponse.json({
    ...skpi,
    user_pengguna: {
      ...(user.data ?? {}),
      profile: profile.data ?? null,
      project: projects.data ?? [],
      skill: skills.data ?? [],
      certificate: certificates.data ?? [],
      experience: experiences.data ?? [],
    },
  });
}
