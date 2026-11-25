import { NextRequest, NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const requested = new URL(req.url).searchParams.get("userId");
  const targetId = requested && isUuid(requested) ? requested : ctx.user.id;

  const { data, error } = await ctx.supabase
    .from("skill")
    .select("*")
    .eq("user_id", targetId)
    .order("category", { ascending: true });

  if (error) return serverError(error, "Gagal mengambil skill.");
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const body = await req.json();
    const category = String(body.category ?? "").trim();
    const nama_skill = String(body.nama_skill ?? "").trim();
    if (!category || !nama_skill) {
      return badRequest("Kategori dan nama skill wajib diisi.");
    }

    const { data, error } = await ctx.supabase
      .from("skill")
      .insert({
        user_id: ctx.user.id,
        category,
        nama_skill,
        level_skill: body.level_skill ? String(body.level_skill) : null,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return serverError(error, "Gagal menambahkan skill.");
  }
}
