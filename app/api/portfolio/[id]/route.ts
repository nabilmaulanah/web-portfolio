import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { isUuid } from "@/lib/api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ message: "Supabase belum dikonfigurasi." }, { status: 503 });
  }

  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ message: "Portfolio tidak ditemukan." }, { status: 404 });
    }

    const supabase = await createClient();
    const { user: viewer } = await getSessionUser();

    const { data: user, error } = await supabase
      .from("user_pengguna")
      .select("*,profile(*)")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("PORTFOLIO DETAIL ERROR:", error);
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    if (!user) {
      return NextResponse.json({ message: "Portfolio tidak ditemukan." }, { status: 404 });
    }

    if (
      user.visibility === "Private" &&
      viewer?.id !== id &&
      viewer?.role !== "admin"
    ) {
      return NextResponse.json(
        { private: true, message: "Portfolio ini bersifat private." },
        { status: 403 }
      );
    }

    const [projects, skills, certificates, experiences, connection] =
      await Promise.all([
        supabase
          .from("project")
          .select("*")
          .eq("user_id", id)
          .order("created_at", { ascending: false }),
        supabase
          .from("skill")
          .select("*")
          .eq("user_id", id)
          .order("category", { ascending: true }),
        supabase
          .from("certificate")
          .select("*")
          .eq("user_id", id)
          .order("created_at", { ascending: false }),
        supabase
          .from("experience")
          .select("*")
          .eq("user_id", id)
          .order("start_date", { ascending: false }),
        viewer
          ? supabase
              .from("user_connections")
              .select("*")
              .or(
                `and(requester_id.eq.${viewer.id},receiver_id.eq.${id}),and(requester_id.eq.${id},receiver_id.eq.${viewer.id})`
              )
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

    return NextResponse.json({
      ...user,
      profile: Array.isArray(user.profile) ? user.profile[0] ?? null : user.profile,
      project: projects.data ?? [],
      skill: skills.data ?? [],
      certificate: certificates.data ?? [],
      experience: experiences.data ?? [],
      connection: connection.data ?? null,
    });
  } catch (error) {
    console.error("PORTFOLIO DETAIL ERROR:", error);
    return NextResponse.json({ message: "Terjadi kesalahan server." }, { status: 500 });
  }
}
