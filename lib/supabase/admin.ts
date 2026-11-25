import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_URL,
  assertSupabaseConfigured,
} from "@/lib/env";

/**
 * Client privileged (service role). HANYA boleh dipanggil di server.
 * Key tidak pernah diekspos ke browser.
 *
 * Dipakai terbatas untuk operasi lintas-user yang sudah diverifikasi
 * secara eksplisit di server (contoh: membuat notifikasi untuk user lain,
 * keputusan admin).
 */
export function createAdminClient(): SupabaseClient {
  const { url } = assertSupabaseConfigured();
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY belum diisi. Operasi admin tertentu membutuhkannya."
    );
  }
  return createSupabaseClient(url || SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function hasServiceRole(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}
