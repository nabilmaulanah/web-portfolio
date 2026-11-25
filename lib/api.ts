import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import type { AppUser } from "@/lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export function json<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function unauthorized(message = "Anda harus login terlebih dahulu.") {
  return NextResponse.json({ message }, { status: 401 });
}

export function forbidden(message = "Anda tidak memiliki akses.") {
  return NextResponse.json({ message }, { status: 403 });
}

export function badRequest(message = "Permintaan tidak valid.") {
  return NextResponse.json({ message }, { status: 400 });
}

export function notFound(message = "Data tidak ditemukan.") {
  return NextResponse.json({ message }, { status: 404 });
}

export function serverError(error: unknown, message = "Terjadi kesalahan server.") {
  console.error(message, error);
  return NextResponse.json({ message }, { status: 500 });
}

export interface AuthedContext {
  supabase: SupabaseClient;
  user: AppUser;
}

/**
 * Ambil user dari session. Mengembalikan null bila tidak login.
 */
export async function currentUser(): Promise<AuthedContext | null> {
  const { supabase, user } = await getSessionUser();
  if (!supabase || !user) return null;
  return { supabase, user };
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}
