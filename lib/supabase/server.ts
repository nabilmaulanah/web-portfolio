import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { assertSupabaseConfigured } from "@/lib/env";

/**
 * Supabase client yang terikat pada cookie session request saat ini.
 * Gunakan di Server Component, Route Handler, atau Server Action.
 */
export async function createClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies();
  const { url, anonKey } = assertSupabaseConfigured();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Dipanggil dari Server Component (read-only). Aman diabaikan:
          // refresh session ditangani oleh proxy.
        }
      },
    },
  });
}
