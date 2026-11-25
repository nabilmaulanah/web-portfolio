import { NextResponse } from "next/server";
import { currentUser, unauthorized, serverError } from "@/lib/api";

export async function POST() {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const { data: existing } = await ctx.supabase
      .from("skpi")
      .select("id,status")
      .eq("user_id", ctx.user.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        {
          message: "SKPI sudah pernah diajukan.",
          data: existing,
        },
        { status: 409 }
      );
    }

    const { data, error } = await ctx.supabase
      .from("skpi")
      .insert({ user_id: ctx.user.id, status: "MENUNGGU" })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: "Pengajuan SKPI berhasil dikirim.",
      data,
    });
  } catch (error) {
    return serverError(error, "Gagal mengajukan SKPI.");
  }
}
