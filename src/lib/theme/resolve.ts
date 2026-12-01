import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getPublicSupabaseEnv } from "@/lib/env";
import { getSessionUser } from "@/lib/auth/session";
import { APPEARANCE_COOKIE, parseAppearance, type Appearance } from "./preferences";

/**
 * Aparência efetiva da requisição: a salva na conta (quando logado) tem
 * prioridade; senão, a do cookie deste aparelho; senão, o padrão.
 */
export const resolveAppearance = cache(async (): Promise<{ appearance: Appearance; fromAccount: boolean; cookieMatches: boolean }> => {
  const cookieRaw = (await cookies()).get(APPEARANCE_COOKIE)?.value;
  const fromCookie = parseAppearance(cookieRaw);
  if (getPublicSupabaseEnv()) {
    const user = await getSessionUser();
    if (user?.appearance) {
      const fromAccount = parseAppearance(user.appearance);
      return {
        appearance: fromAccount,
        fromAccount: true,
        cookieMatches: JSON.stringify(fromAccount) === JSON.stringify(fromCookie) && Boolean(cookieRaw),
      };
    }
  }
  return { appearance: fromCookie, fromAccount: false, cookieMatches: true };
});
