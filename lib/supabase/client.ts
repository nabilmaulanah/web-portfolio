"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { assertSupabaseConfigured } from "@/lib/env";

let browserClient: SupabaseClient | null = null;

export function createClient(): SupabaseClient {
  if (browserClient) return browserClient;
  const { url, anonKey } = assertSupabaseConfigured();
  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}
