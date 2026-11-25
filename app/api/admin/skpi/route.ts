import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await requireAdmin();
  if (!ctx) {
    return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  }

  const { data, error } = await ctx.supabase
    .from("skpi")
    .select("*, user_pengguna(id,nama,nim,prodi,angkatan)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}
