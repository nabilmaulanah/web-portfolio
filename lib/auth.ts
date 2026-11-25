import type { SupabaseClient, User as AuthUser } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { AppUser, Profile } from "@/lib/types";

export interface SessionResult {
  supabase: SupabaseClient | null;
  authUser: AuthUser | null;
  user: AppUser | null;
}

function normalizeProfile(value: unknown): Profile | null {
  if (!value) return null;
  if (Array.isArray(value)) return (value[0] as Profile) ?? null;
  return value as Profile;
}

/**
 * Ambil user Supabase Auth + baris user_pengguna (beserta profile).
 * Tidak pernah melempar error karena env belum dikonfigurasi.
 */
export async function getSessionUser(): Promise<SessionResult> {
  if (!isSupabaseConfigured()) {
    return { supabase: null, authUser: null, user: null };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      return { supabase, authUser: null, user: null };
    }

    const { data, error } = await supabase
      .from("user_pengguna")
      .select("*, profile(*)")
      .eq("id", authUser.id)
      .maybeSingle();

    if (error || !data) {
      // Fallback bila trigger belum membuat baris: bentuk minimal dari metadata.
      return {
        supabase,
        authUser,
        user: {
          id: authUser.id,
          nama:
            (authUser.user_metadata?.nama as string) ??
            authUser.email?.split("@")[0] ??
            "Mahasiswa",
          nim: (authUser.user_metadata?.nim as string) ?? "-",
          prodi: (authUser.user_metadata?.prodi as string) ?? "-",
          angkatan: Number(authUser.user_metadata?.angkatan) || 0,
          email: authUser.email ?? "",
          role: "student",
          visibility: "Public",
          profile: null,
        },
      };
    }

    const row = data as Record<string, unknown>;
    const user: AppUser = {
      id: row.id as string,
      nama: row.nama as string,
      nim: row.nim as string,
      prodi: row.prodi as string,
      angkatan: row.angkatan as number,
      email: row.email as string,
      role: (row.role as AppUser["role"]) ?? "student",
      visibility: (row.visibility as AppUser["visibility"]) ?? "Public",
      created_at: row.created_at as string | undefined,
      updated_at: row.updated_at as string | undefined,
      profile: normalizeProfile(row.profile),
    };

    return { supabase, authUser, user };
  } catch {
    return { supabase: null, authUser: null, user: null };
  }
}

export async function requireUser(): Promise<{
  supabase: SupabaseClient;
  authUser: AuthUser;
  user: AppUser;
} | null> {
  const session = await getSessionUser();
  if (!session.supabase || !session.authUser || !session.user) return null;
  return {
    supabase: session.supabase,
    authUser: session.authUser,
    user: session.user,
  };
}

export async function requireAdmin(): Promise<{
  supabase: SupabaseClient;
  authUser: AuthUser;
  user: AppUser;
} | null> {
  const session = await requireUser();
  if (!session) return null;
  if (session.user.role !== "admin") return null;
  return session;
}
