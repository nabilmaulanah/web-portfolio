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
    .from("experience")
    .select("*")
    .eq("user_id", targetId)
    .order("start_date", { ascending: false });

  if (error) return serverError(error, "Gagal mengambil pengalaman.");
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const body = await req.json();
    const jabatan = String(body.jabatan ?? "").trim();
    const organisasi = String(body.organisasi ?? "").trim();
    const startDate = String(body.startDate ?? "").trim();
    if (!jabatan || !organisasi || !startDate) {
      return badRequest("Jabatan, organisasi, dan tanggal mulai wajib diisi.");
    }

    const { data, error } = await ctx.supabase
      .from("experience")
      .insert({
        user_id: ctx.user.id,
        jabatan,
        organisasi,
        description: body.description ? String(body.description) : null,
        start_date: startDate,
        end_date: body.endDate ? String(body.endDate) : null,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return serverError(error, "Gagal menambahkan pengalaman.");
  }
}
