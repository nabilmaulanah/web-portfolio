import { NextRequest, NextResponse } from "next/server";
import { currentUser, unauthorized, serverError } from "@/lib/api";
import { uploadImage } from "@/lib/storage";

export async function POST(req: NextRequest) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ message: "File tidak ditemukan." }, { status: 400 });
    }

    const uploaded = await uploadImage(ctx.supabase, "project-images", ctx.user.id, file);
    return NextResponse.json({ success: true, image: uploaded.url, path: uploaded.path });
  } catch (error) {
    return serverError(error, "Upload gambar gagal.");
  }
}
