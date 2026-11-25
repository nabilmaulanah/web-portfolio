import { NextResponse } from "next/server";
import { currentUser, unauthorized, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { supabase, user } = ctx;

  try {
    const [profile, projects, skills, certificates, experiences] =
      await Promise.all([
        supabase.from("profile").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("project").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("skill").select("*").eq("user_id", user.id).order("category", { ascending: true }),
        supabase.from("certificate").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("experience").select("*").eq("user_id", user.id).order("start_date", { ascending: false }),
      ]);

    return NextResponse.json({
      user: {
        nama: user.nama,
        nim: user.nim,
        prodi: user.prodi,
        angkatan: user.angkatan,
        email: user.email,
      },
      profile: profile.data ?? null,
      projects: projects.data ?? [],
      skills: skills.data ?? [],
      certificates: certificates.data ?? [],
      experiences: experiences.data ?? [],
    });
  } catch (error) {
    return serverError(error, "Gagal mengambil data CV.");
  }
}
