import "server-only";
/**
 * Repositório de anotações — schema real:
 *  - public.notes (content_doc + content_text, is_favorite, version, lixeira com prazo)
 *  - RPCs com versão: update_note_with_version, set_note_deleted_with_version,
 *    purge_note_with_version (verificam auth.uid() e a versão; SQLSTATE 40001
 *    quando outro aparelho salvou antes)
 *  - public.note_tags + public.note_tag_links (etiquetas)
 *  - public.note_folders
 *
 * user_id vem sempre da sessão verificada no servidor.
 */
import { DataError, toDataError, unwrap, type Db } from "@/lib/data/server";
import { searchPattern } from "@/lib/data/search";
import { NOTE_TRASH_RETENTION_DAYS, textToDoc } from "./logic";
import type { Note, NoteFilters, NoteFolder } from "./types";

const SELECT =
  "id, title, content_text, folder_id, is_favorite, deleted_at, trash_expires_at, version, created_at, updated_at, note_tag_links(note_tags(name))";

interface NoteRow {
  id: string;
  title: string | null;
  content_text: string;
  folder_id: string | null;
  is_favorite: boolean;
  deleted_at: string | null;
  trash_expires_at: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  note_tag_links?: { note_tags: { name: string } | null }[];
}

const toNote = (r: NoteRow): Note => ({
  id: r.id,
  title: r.title ?? "",
  content: r.content_text,
  folderId: r.folder_id,
  tags: (r.note_tag_links ?? [])
    .map((l) => l.note_tags?.name)
    .filter((n): n is string => Boolean(n))
    .sort((a, b) => a.localeCompare(b, "pt-BR")),
  favorite: r.is_favorite,
  deletedAt: r.deleted_at,
  trashExpiresAt: r.trash_expires_at,
  version: Number(r.version),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/**
 * Parâmetros de função no Postgres não carregam nulidade, então os tipos
 * gerados declaram p_title/p_folder_id como string. NULL é válido (as colunas
 * notes.title e notes.folder_id aceitam NULL); o cast fica restrito a isso.
 */
const nullable = (v: string | null) => v as string;

export const CONFLICT_MESSAGE = "Esta anotação foi alterada em outro aparelho. Recarregue para ver a versão mais recente antes de salvar.";

function rpcError(error: { code?: string; message?: string }, context: string, conflict = CONFLICT_MESSAGE): DataError {
  if (error.code === "40001") return new DataError(conflict, "conflict");
  return toDataError(error, context);
}

export async function listNotes(db: Db, userId: string, f: NoteFilters): Promise<Note[]> {
  let q = db.from("notes").select(SELECT).eq("user_id", userId);
  if (f.view === "lixeira") q = q.not("deleted_at", "is", null);
  else {
    q = q.is("deleted_at", null);
    if (f.view === "favoritas") q = q.eq("is_favorite", true);
  }
  if (f.folderId) q = q.eq("folder_id", f.folderId);
  if (f.tag) {
    const ids = await noteIdsWithTag(db, userId, f.tag);
    if (!ids.length) return [];
    q = q.in("id", ids);
  }
  if (f.q) {
    const p = searchPattern(f.q);
    if (p) q = q.or(`title.ilike.${p},content_text.ilike.${p}`);
  }
  const rows = unwrap(await q.order("updated_at", { ascending: false }).limit(500), "listar anotações") as NoteRow[];
  return rows.map(toNote);
}

async function noteIdsWithTag(db: Db, userId: string, tag: string): Promise<string[]> {
  const tags = unwrap(await db.from("note_tags").select("id").eq("user_id", userId).eq("name", tag).limit(1), "ler etiqueta");
  if (!tags[0]) return [];
  const links = unwrap(
    await db.from("note_tag_links").select("note_id").eq("user_id", userId).eq("tag_id", tags[0].id).limit(2000),
    "ler etiqueta",
  );
  return links.map((l) => l.note_id);
}

export async function getNote(db: Db, userId: string, id: string): Promise<Note | null> {
  const r = await db.from("notes").select(SELECT).eq("id", id).eq("user_id", userId).maybeSingle();
  return r.data ? toNote(r.data as NoteRow) : null;
}

/** Etiquetas em uso em notas fora da lixeira, para o filtro. */
export async function listTags(db: Db, userId: string): Promise<string[]> {
  const rows = unwrap(
    await db
      .from("note_tags")
      .select("name, note_tag_links!inner(notes!inner(deleted_at))")
      .eq("user_id", userId)
      .is("note_tag_links.notes.deleted_at", null)
      .limit(2000),
    "listar etiquetas",
  );
  return [...new Set(rows.map((r) => r.name))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export async function listFolders(db: Db, userId: string): Promise<NoteFolder[]> {
  return unwrap(
    await db.from("note_folders").select("id, name").eq("user_id", userId).order("position").order("name"),
    "listar pastas",
  );
}

export interface NoteInput {
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
}

export async function createNote(db: Db, userId: string, input: NoteInput): Promise<string> {
  const r = unwrap(
    await db
      .from("notes")
      .insert({
        user_id: userId,
        title: input.title || null,
        content_doc: textToDoc(input.content),
        content_text: input.content,
        folder_id: input.folderId,
      })
      .select("id")
      .single(),
    "criar anotação",
  );
  await setNoteTags(db, userId, r.id, input.tags);
  return r.id;
}

/** Salva título/conteúdo/pasta via RPC com versão; devolve a nova versão. */
export async function updateNote(
  db: Db,
  userId: string,
  id: string,
  version: number,
  input: NoteInput & { favorite?: boolean },
): Promise<number> {
  let favorite = input.favorite;
  if (favorite === undefined) {
    const current = await getNote(db, userId, id);
    if (!current) throw new DataError("Anotação não encontrada.");
    favorite = current.favorite;
  }
  const { data, error } = await db.rpc("update_note_with_version", {
    p_note_id: id,
    p_expected_version: version,
    p_title: nullable(input.title || null),
    p_content_doc: textToDoc(input.content),
    p_content_text: input.content,
    p_folder_id: nullable(input.folderId),
    p_is_favorite: favorite,
  });
  if (error) throw rpcError(error, "salvar anotação");
  await setNoteTags(db, userId, id, input.tags);
  return Number(data[0].new_version);
}

/** Favoritar: mesma RPC, reaproveitando o conteúdo salvo. */
export async function setNoteFavorite(db: Db, userId: string, id: string, version: number, favorite: boolean): Promise<number> {
  const current = await getNote(db, userId, id);
  if (!current || current.deletedAt) throw new DataError("Anotação não encontrada.");
  if (current.version !== version) throw new DataError(CONFLICT_MESSAGE, "conflict");
  const { data, error } = await db.rpc("update_note_with_version", {
    p_note_id: id,
    p_expected_version: version,
    p_title: nullable(current.title || null),
    p_content_doc: textToDoc(current.content),
    p_content_text: current.content,
    p_folder_id: nullable(current.folderId),
    p_is_favorite: favorite,
  });
  if (error) throw rpcError(error, "favoritar anotação");
  return Number(data[0].new_version);
}

/** Lixeira / restaurar via RPC com versão. */
export async function setNoteTrashed(db: Db, id: string, version: number, trashed: boolean): Promise<number> {
  const { data, error } = await db.rpc("set_note_deleted_with_version", {
    p_note_id: id,
    p_expected_version: version,
    p_deleted: trashed,
    ...(trashed ? { p_trash_expires_at: new Date(Date.now() + NOTE_TRASH_RETENTION_DAYS * 86_400_000).toISOString() } : {}),
  });
  if (error)
    throw rpcError(
      error,
      trashed ? "mover anotação para a lixeira" : "restaurar anotação",
      trashed ? CONFLICT_MESSAGE : "Não foi possível restaurar: a anotação mudou ou o prazo da lixeira expirou.",
    );
  return Number(data[0].new_version);
}

/** Exclusão definitiva — a RPC só aceita notas que estão na lixeira. */
export async function purgeNote(db: Db, id: string, version: number): Promise<void> {
  const { error } = await db.rpc("purge_note_with_version", { p_note_id: id, p_expected_version: version });
  if (error) throw rpcError(error, "excluir anotação", "Mova para a lixeira antes de excluir definitivamente (ou recarregue: a anotação mudou).");
}

/** Sincroniza as etiquetas da nota (cria as que faltam; remove ligações antigas). */
async function setNoteTags(db: Db, userId: string, noteId: string, names: string[]): Promise<void> {
  const existing = unwrap(
    await db.from("note_tag_links").select("tag_id, note_tags(name)").eq("user_id", userId).eq("note_id", noteId),
    "ler etiquetas",
  ) as { tag_id: string; note_tags: { name: string } | null }[];
  const current = new Map(existing.map((l) => [l.note_tags?.name ?? "", l.tag_id]));
  const toRemove = existing.filter((l) => !names.includes(l.note_tags?.name ?? "")).map((l) => l.tag_id);
  const toAdd = names.filter((n) => !current.has(n));

  if (toRemove.length) {
    unwrap(
      await db.from("note_tag_links").delete().eq("user_id", userId).eq("note_id", noteId).in("tag_id", toRemove),
      "remover etiquetas",
    );
  }
  if (!toAdd.length) return;
  const known = unwrap(await db.from("note_tags").select("id, name").eq("user_id", userId).in("name", toAdd), "ler etiquetas");
  const ids = new Map(known.map((t) => [t.name, t.id]));
  const missing = toAdd.filter((n) => !ids.has(n));
  if (missing.length) {
    const created = unwrap(
      await db.from("note_tags").insert(missing.map((name) => ({ user_id: userId, name }))).select("id, name"),
      "criar etiquetas",
    );
    for (const t of created) ids.set(t.name, t.id);
  }
  unwrap(
    await db.from("note_tag_links").insert(toAdd.map((n) => ({ note_id: noteId, tag_id: ids.get(n)!, user_id: userId }))),
    "ligar etiquetas",
  );
}

export async function createFolder(db: Db, userId: string, name: string): Promise<void> {
  unwrap(await db.from("note_folders").insert({ user_id: userId, name }).select("id").single(), "criar pasta");
}
export async function renameFolder(db: Db, userId: string, id: string, name: string): Promise<void> {
  unwrap(await db.from("note_folders").update({ name }).eq("id", id).eq("user_id", userId).select("id").single(), "renomear pasta");
}
/** Excluir pasta não exclui as anotações: elas ficam sem pasta (FK ON DELETE SET NULL). */
export async function deleteFolder(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("note_folders").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir pasta");
}

/** Últimas anotações (painel). */
export async function listRecentNotes(db: Db, userId: string, limit = 4): Promise<Pick<Note, "id" | "title" | "content">[]> {
  const rows = unwrap(
    await db
      .from("notes")
      .select("id, title, content_text")
      .eq("user_id", userId)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false })
      .limit(limit),
    "listar anotações recentes",
  );
  return rows.map((r) => ({ id: r.id, title: r.title ?? "", content: r.content_text }));
}
