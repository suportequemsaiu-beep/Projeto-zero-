/** Rotas acessíveis sem sessão. Todo o resto exige login (ver src/proxy.ts). */
const PUBLIC_PATHS = new Set([
  "/",
  "/entrar",
  "/cadastro",
  "/recuperar-senha",
  "/offline",
  "/configuracao-pendente",
  "/privacidade",
]);

const PUBLIC_PREFIXES = ["/auth/"];

export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Aceita somente caminhos internos para redirecionar após o login, evitando
 * open redirect (ex.: "//site.com" ou "https://...").
 */
export function safeNextPath(value: unknown, fallback = "/inicio"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (/[\r\n]/.test(value)) return fallback;
  return value;
}
