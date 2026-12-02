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

/**
 * Prazo de recuperação da lixeira. PROVISÓRIO: a retenção da lixeira de notas
 * é uma decisão pendente (PENDING_DECISIONS_V0_6 §E.4). O banco exige um prazo
 * futuro ao enviar para a lixeira (set_note_deleted_with_version).
 */
export const NOTE_TRASH_RETENTION_DAYS = 30;

type DocNode = { type: string; content?: DocNode[]; text?: string };

/**
 * Texto puro → documento do banco (notes.content_doc, content_schema_version 1):
 * {"type":"doc","content":[parágrafos]} — formato exigido pela CHECK da tabela.
 * Uma linha = um parágrafo; linhas vazias viram parágrafos vazios.
 */
export function textToDoc(text: string): { type: "doc"; content: DocNode[] } {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (lines.length === 1 && lines[0] === "") return { type: "doc", content: [] };
  return {
    type: "doc",
    content: lines.map((line) => (line ? { type: "paragraph", content: [{ type: "text", text: line }] } : { type: "paragraph" })),
  };
}
