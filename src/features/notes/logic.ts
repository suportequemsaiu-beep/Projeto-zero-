/** Normaliza etiquetas digitadas ("Casa, #ideias ,casa") → ["casa","ideias"]. */
export function parseTags(raw: string): string[] {
  const out: string[] = [];
  for (const part of raw.split(/[,;\n]/)) {
    const t = part.trim().replace(/^#+/, "").toLocaleLowerCase("pt-BR").replace(/\s+/g, "-").slice(0, 30);
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

/** Título exibido: o título ou a primeira linha do conteúdo. */
export function displayTitle(n: { title: string; content: string }): string {
  if (n.title.trim()) return n.title.trim();
  const first = n.content.split("\n").find((l) => l.trim());
  return first ? first.trim().slice(0, 80) : "Sem título";
}

/** Prévia em uma linha (sem o título repetido). */
export function preview(n: { title: string; content: string }, max = 140): string {
  let text = n.content;
  if (!n.title.trim()) text = text.split("\n").slice(1).join("\n");
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}
