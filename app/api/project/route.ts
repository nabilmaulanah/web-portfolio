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

  const { searchParams } = new URL(req.url);
  const requested = searchParams.get("userId");
  const targetId = requested && isUuid(requested) ? requested : ctx.user.id;

  const { data, error } = await ctx.supabase
    .from("project")
    .select("*")
    .eq("user_id", targetId)
    .order("created_at", { ascending: false });

  if (error) return serverError(error, "Gagal mengambil project.");
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const formData = await req.formData();
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return badRequest("Judul project wajib diisi.");

    let image = String(formData.get("image") ?? "").trim();
    const file = formData.get("image");
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImage(ctx.supabase, "project-images", ctx.user.id, file);
      image = uploaded.url;
    }

    const { data, error } = await ctx.supabase
      .from("project")
      .insert({
        user_id: ctx.user.id,
        title,
        description: String(formData.get("description") ?? "") || null,
        github: String(formData.get("github") ?? "") || null,
        demo: String(formData.get("demo") ?? "") || null,
        tech_stack: String(formData.get("tech_stack") ?? "") || null,
        status: String(formData.get("status") ?? "Progress"),
        image: image || null,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, project: data });
  } catch (error) {
    return serverError(error, "Gagal menambahkan project.");
  }
}
