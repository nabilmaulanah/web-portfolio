import { NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
} from "@/lib/api";

interface Context {
  params: Promise<{ id: string }>;
}

const ACTIONS = ["accept", "reject", "cancel", "remove"];

async function handle(id: string, action: string) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();
  if (!isUuid(id)) return badRequest("ID tidak valid.");
  if (!ACTIONS.includes(action)) return badRequest("Aksi tidak valid.");

  const { data, error } = await ctx.supabase.rpc("respond_connection", {
    p_id: id,
    p_action: action,
  });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, connection: data });
}

export async function PATCH(req: Request, { params }: Context) {
  const { id } = await params;
  try {
    const body = await req.json();
    return handle(id, String(body.action ?? ""));
  } catch (error) {
    return serverError(error, "Gagal memproses koneksi.");
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  return handle(id, "remove");
}
