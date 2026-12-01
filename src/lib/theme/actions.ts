"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { APPEARANCE_COOKIE, appearanceSchema, serializeAppearance, type Appearance } from "./preferences";

export type SaveAppearanceResult = { ok: true } | { ok: false; message: string };

/**
 * Salva as preferências visuais:
 * 1) cookie do aparelho — o servidor já renderiza o tema certo (sem "piscar");
 * 2) metadados da conta no Supabase Auth — acompanham o usuário em outros
 *    aparelhos. Preferências visuais não dão acesso a nada, então podem ficar
 *    em user_metadata (editável pelo próprio usuário).
 */
export async function saveAppearanceAction(input: Appearance): Promise<SaveAppearanceResult> {
  const parsed = appearanceSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Preferência inválida." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { ok: false, message: "Sua sessão expirou. Entre novamente." };

  const cookieStore = await cookies();
  cookieStore.set(APPEARANCE_COOKIE, serializeAppearance(parsed.data), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });

  const { error } = await supabase.auth.updateUser({ data: { appearance: parsed.data } });
  if (error) {
    return { ok: false, message: "Aplicada neste aparelho, mas não foi possível sincronizar com sua conta." };
  }
  return { ok: true };
}
