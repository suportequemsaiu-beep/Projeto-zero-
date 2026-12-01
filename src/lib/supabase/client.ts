"use client";

import { createBrowserClient } from "@supabase/ssr";
import { requirePublicSupabaseEnv } from "@/lib/env";

let browserClient: ReturnType<typeof createBrowserClient> | undefined;

/** Cliente Supabase do navegador (sessão em cookies, compartilhada com o servidor). */
export function createClient() {
  if (!browserClient) {
    const { url, key } = requirePublicSupabaseEnv();
    browserClient = createBrowserClient(url, key);
  }
  return browserClient;
}
