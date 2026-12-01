import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
  displayName: string | null;
  /** Aparência salva na conta (user_metadata.appearance), se houver. */
  appearance: unknown;
}

/**
 * Camada de acesso à sessão (DAL). O id do usuário vem SEMPRE do JWT validado
 * no servidor (getClaims), nunca de dados enviados pelo cliente.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;
  const meta = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const name = typeof meta.display_name === "string" ? meta.display_name : typeof meta.full_name === "string" ? meta.full_name : null;
  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
    displayName: name,
    appearance: meta.appearance ?? null,
  };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/entrar");
  return user;
}
