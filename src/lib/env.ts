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
  const problem = publicSupabaseEnvProblem(url, key);
  if (problem) {
    // Tratada como "não configurado" (página Configuração pendente); o motivo
    // vai só para o log do servidor, sem o valor da chave.
    console.error(`[config] Supabase recusado: ${problem}`);
    return null;
  }
  return { url, key };
}

/** Único projeto Supabase remoto permitido (Projeto Zero). */
export const PROJECT_REF = "wgqndgogxmkfnfifmxdh";

/**
 * Confere a configuração pública antes de usá-la. Recusa:
 *  - qualquer projeto remoto que não seja o do Projeto Zero (ex.: o do Quem Saiu);
 *  - chave secreta (sb_secret_… ou JWT com role service_role) numa variável
 *    NEXT_PUBLIC_*, que seria enviada ao navegador;
 *  - chave legada de outro projeto.
 * Devolve a descrição do problema (sem o valor da chave) ou null.
 */
export function publicSupabaseEnvProblem(url: string, key: string): string | null {
  let host: string;
  try {
    const u = new URL(url);
    host = u.hostname;
    const local = host === "localhost" || host === "127.0.0.1";
    if (!local && (u.protocol !== "https:" || host !== `${PROJECT_REF}.supabase.co`)) {
      return `NEXT_PUBLIC_SUPABASE_URL deve ser https://${PROJECT_REF}.supabase.co (ou o Supabase local).`;
    }
  } catch {
    return "NEXT_PUBLIC_SUPABASE_URL não é uma URL válida.";
  }
  if (key.startsWith("sb_secret_")) return "a chave informada é SECRETA; use a chave publicável (sb_publishable_…).";
  const claims = jwtClaims(key);
  if (claims) {
    if (claims.role !== "anon") return "a chave informada não é a chave anon/publicável.";
    const remote = host !== "localhost" && host !== "127.0.0.1";
    if (remote && claims.ref !== undefined && claims.ref !== PROJECT_REF) return "a chave informada é de outro projeto Supabase.";
  }
  return null;
}

function jwtClaims(token: string): { role?: unknown; ref?: unknown } | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const json = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(json.padEnd(json.length + ((4 - (json.length % 4)) % 4), "="))) as { role?: unknown; ref?: unknown };
  } catch {
    return null;
  }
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
