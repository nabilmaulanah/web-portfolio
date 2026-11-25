import { NextRequest, NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
} from "@/lib/api";
import { uploadImage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const requested = new URL(req.url).searchParams.get("userId");
  const targetId = requested && isUuid(requested) ? requested : ctx.user.id;

  const { data, error } = await ctx.supabase
    .from("certificate")
    .select("*")
    .eq("user_id", targetId)
    .order("created_at", { ascending: false });

  if (error) return serverError(error, "Gagal mengambil sertifikat.");
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const formData = await req.formData();
    const title = String(formData.get("title") ?? "").trim();
    const issuer = String(formData.get("issuer") ?? "").trim();
    const year = String(formData.get("year") ?? "").trim();
    if (!title || !issuer || !year) {
      return badRequest("Judul, penerbit, dan tahun wajib diisi.");
    }

    let image = String(formData.get("image") ?? "").trim();
    const file = formData.get("image");
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImage(
        ctx.supabase,
        "certificate-images",
        ctx.user.id,
        file
      );
      image = uploaded.url;
    }

    const { data, error } = await ctx.supabase
      .from("certificate")
      .insert({
        user_id: ctx.user.id,
        title,
        issuer,
        year,
        image: image || null,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return serverError(error, "Gagal menambahkan sertifikat.");
  }
}
