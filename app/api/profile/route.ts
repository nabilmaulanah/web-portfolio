import { NextResponse } from "next/server";
import { currentUser, unauthorized, serverError } from "@/lib/api";
import { uploadImage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { supabase, user } = ctx;

  const { data: profile } = await supabase
    .from("profile")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({
    ...(profile ?? {}),
    nama: user.nama,
    nim: user.nim,
    prodi: user.prodi,
    angkatan: user.angkatan,
    email: user.email,
    visibility: user.visibility,
    role: user.role,
  });
}

async function saveProfile(req: Request) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const { supabase, user } = ctx;

  try {
    const formData = await req.formData();

    const bio = String(formData.get("bio") ?? "");
    const alamat = String(formData.get("alamat") ?? "");
    const no_hp = String(formData.get("no_hp") ?? "");
    const linkedin = String(formData.get("linkedin") ?? "");
    const github = String(formData.get("github") ?? "");
    const website = String(formData.get("website") ?? "");
    const visibility = String(formData.get("visibility") ?? user.visibility);
    const nama = String(formData.get("nama") ?? user.nama);
    const prodi = String(formData.get("prodi") ?? user.prodi);
    const angkatan = Number(formData.get("angkatan") ?? user.angkatan) || user.angkatan;

    if (!["Public", "Private"].includes(visibility)) {
      return NextResponse.json({ message: "Visibility tidak valid." }, { status: 400 });
    }

    let foto: string | undefined;
    const file = formData.get("foto");
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImage(supabase, "profile-images", user.id, file);
      foto = uploaded.url;
    }

    const { error: userError } = await supabase
      .from("user_pengguna")
      .update({ nama, prodi, angkatan, visibility })
      .eq("id", user.id);

    if (userError) throw userError;

    const payload: Record<string, unknown> = {
      user_id: user.id,
      bio,
      alamat,
      no_hp,
      linkedin,
      github,
      website,
    };
    if (foto) payload.foto = foto;

    const { error: profileError } = await supabase
      .from("profile")
      .upsert(payload, { onConflict: "user_id" });

    if (profileError) throw profileError;

    return NextResponse.json({ success: true, message: "Profil berhasil disimpan." });
  } catch (error) {
    return serverError(error, "Gagal menyimpan profil.");
  }
}

export async function POST(req: Request) {
  return saveProfile(req);
}

export async function PUT(req: Request) {
  return saveProfile(req);
}
