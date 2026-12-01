/**
 * Variáveis públicas do app. Apenas a URL e a chave publicável (anon) do
 * Supabase chegam ao navegador; elas são públicas por desenho e a proteção
 * real dos dados é feita pelas políticas RLS do banco.
 *
 * `process.env.NEXT_PUBLIC_*` precisa ser lido de forma literal para que o
 * Next.js consiga embutir os valores no bundle do cliente.
 */
export function getPublicSupabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export function requirePublicSupabaseEnv(): { url: string; key: string } {
  const env = getPublicSupabaseEnv();
  if (!env) {
    throw new Error(
      "Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY em .env.local.",
    );
  }
  return env;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
