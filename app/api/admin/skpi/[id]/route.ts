import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/api";

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!isUuid(id)) return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });

  const { data: skpi } = await ctx.supabase
    .from("skpi")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!skpi) return NextResponse.json({ message: "Data tidak ditemukan." }, { status: 404 });

  const [user, profile, projects, skills, certificates, experiences] =
    await Promise.all([
      ctx.supabase.from("user_pengguna").select("id,nama,nim,prodi,angkatan,email").eq("id", skpi.user_id).maybeSingle(),
      ctx.supabase.from("profile").select("*").eq("user_id", skpi.user_id).maybeSingle(),
      ctx.supabase.from("project").select("*").eq("user_id", skpi.user_id),
      ctx.supabase.from("skill").select("*").eq("user_id", skpi.user_id),
      ctx.supabase.from("certificate").select("*").eq("user_id", skpi.user_id),
      ctx.supabase.from("experience").select("*").eq("user_id", skpi.user_id),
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

export async function PUT(req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!isUuid(id)) return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });

  const body = await req.json();
  const allowed = ["MENUNGGU", "DIPROSES", "DISETUJUI", "DITOLAK"];
  if (!allowed.includes(body.status)) {
    return NextResponse.json({ message: "Status tidak valid." }, { status: 400 });
  }

  const { data, error } = await ctx.supabase
    .from("skpi")
    .update({
      status: body.status,
      catatan: body.catatan ? String(body.catatan) : null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ message: error.message }, { status: 500 });
  return NextResponse.json({ message: "Keputusan berhasil disimpan.", data });
}
