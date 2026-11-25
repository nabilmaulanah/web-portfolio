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

  const { data } = await ctx.supabase
    .from("contact_message")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) return NextResponse.json({ message: "Pesan tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, data });
}

export async function PATCH(_req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!isUuid(id)) return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });

  const { data, error } = await ctx.supabase
    .from("contact_message")
    .update({ is_read: true })
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ message: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}

export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!isUuid(id)) return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });

  const { error } = await ctx.supabase.from("contact_message").delete().eq("id", id);
  if (error) return NextResponse.json({ message: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
