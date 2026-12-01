/**
 * Monta um padrão seguro para filtros ilike do PostgREST dentro de `or(...)`.
 * Remove tudo que não for letra, número, espaço ou pontuação simples — assim
 * o termo não consegue injetar operadores (vírgulas, parênteses, aspas) no
 * filtro. Usa `*` como curinga (equivalente a `%` no PostgREST).
 */
export function searchPattern(raw: string): string | null {
  const q = raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s\-'.@]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  if (!q) return null;
  return `"*${q}*"`;
}
