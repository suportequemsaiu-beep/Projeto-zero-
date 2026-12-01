import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/routes";

const ALLOWED: EmailOtpType[] = ["signup", "recovery", "email_change", "email", "invite", "magiclink"];

/**
 * Alternativa ao /auth/callback para templates de e-mail que enviam
 * token_hash (recomendado pelo Supabase para SSR quando o link pode ser
 * aberto em outro navegador/aparelho).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const fallbackNext = type === "recovery" ? "/auth/nova-senha" : "/inicio";
  const next = safeNextPath(searchParams.get("next"), fallbackNext);

  if (tokenHash && type && ALLOWED.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL("/entrar?erro=link", origin));
}
