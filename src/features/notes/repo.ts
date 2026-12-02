import "server-only";
/**
 * Repositório de anotações. ATENÇÃO: schema PROVISÓRIO local.
 *
 * Concorrência: toda alteração exige a `version` lida; se outro aparelho salvou
 * antes, nenhuma linha é afetada e o usuário é avisado (sem sobrescrever).
 * O schema real tem RPCs com versão (update_note_with_version etc.) — quando o
 * acesso ao schema real existir, estas funções devem chamá-las.
 */
import { DataError, unwrap, type Db } from "@/lib/data/server";
import { searchPattern } from "@/lib/data/search";
import type { Note, NoteFilters, NoteFolder } from "./types";

interface NoteRow {
  id: string;
  title: string;
  content: string;
  folder_id: string | null;
  tags: string[];
  pinned: boolean;
  favorite: boolean;
  archived_at: string | null;
  deleted_at: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

const SELECT = "id, title, content, folder_id, tags, pinned, favorite, archived_at, deleted_at, version, created_at, updated_at";

const toNote = (r: NoteRow): Note => ({
  id: r.id,
  title: r.title,
  content: r.content,
  folderId: r.folder_id,
  tags: r.tags ?? [],
  pinned: r.pinned,
  favorite: r.favorite,
  archivedAt: r.archived_at,
  deletedAt: r.deleted_at,
  version: r.version,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export const CONFLICT_MESSAGE = "Esta anotação foi alterada em outro aparelho. Recarregue para ver a versão mais recente antes de salvar.";

export async function listNotes(db: Db, userId: string, f: NoteFilters): Promise<Note[]> {
  let q = db.from("notes").select(SELECT).eq("user_id", userId);
  if (f.view === "lixeira") q = q.not("deleted_at", "is", null);
  else {
    q = q.is("deleted_at", null);
    q = f.view === "arquivadas" ? q.not("archived_at", "is", null) : q.is("archived_at", null);
    if (f.view === "favoritas") q = q.eq("favorite", true);
  }
  if (f.folderId) q = q.eq("folder_id", f.folderId);
  if (f.tag) q = q.contains("tags", [f.tag]);
  if (f.q) {
    const p = searchPattern(f.q);
    if (p) q = q.or(`title.ilike.${p},content.ilike.${p}`);
  }
  const rows = unwrap(await q.order("pinned", { ascending: false }).order("updated_at", { ascending: false }).limit(500), "listar anotações") as NoteRow[];
  return rows.map(toNote);
}

export async function getNote(db: Db, userId: string, id: string): Promise<Note | null> {
  const r = await db.from("notes").select(SELECT).eq("id", id).eq("user_id", userId).maybeSingle();
  return r.data ? toNote(r.data as NoteRow) : null;
}

/** Etiquetas em uso (notas não excluídas), para o filtro. */
export async function listTags(db: Db, userId: string): Promise<string[]> {
  const rows = unwrap(await db.from("notes").select("tags").eq("user_id", userId).is("deleted_at", null).limit(2000), "listar etiquetas") as {
    tags: string[];
  }[];
  return [...new Set(rows.flatMap((r) => r.tags ?? []))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export async function listFolders(db: Db, userId: string): Promise<NoteFolder[]> {
  return unwrap(await db.from("note_folders").select("id, name").eq("user_id", userId).order("name"), "listar pastas") as NoteFolder[];
}

export interface NoteInput {
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
}

export async function createNote(db: Db, input: NoteInput): Promise<string> {
  const r = unwrap(
    await db.from("notes").insert({ title: input.title, content: input.content, folder_id: input.folderId, tags: input.tags }).select("id").single(),
    "criar anotação",
  ) as { id: string };
  return r.id;
}

type Patch = Partial<{ title: string; content: string; folder_id: string | null; tags: string[]; pinned: boolean; favorite: boolean; archived_at: string | null; deleted_at: string | null }>;

/** Atualiza só se a versão bate; devolve a nova versão. */
export async function patchNote(db: Db, userId: string, id: string, version: number, patch: Patch): Promise<number> {
  const res = await db
    .from("notes")
    .update({ ...patch, version: version + 1, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
    .eq("version", version)
    .select("version");
  const rows = unwrap(res, "salvar anotação") as { version: number }[];
  if (!rows.length) throw new DataError(CONFLICT_MESSAGE, "conflict");
  return rows[0].version;
}

/** Exclusão definitiva — só a partir da lixeira. */
export async function purgeNote(db: Db, userId: string, id: string): Promise<void> {
  const rows = unwrap(
    await db.from("notes").delete().eq("id", id).eq("user_id", userId).not("deleted_at", "is", null).select("id"),
    "excluir anotação",
  ) as unknown[];
  if (!rows.length) throw new DataError("Mova para a lixeira antes de excluir definitivamente.");
}

export async function createFolder(db: Db, name: string): Promise<void> {
  unwrap(await db.from("note_folders").insert({ name }).select("id").single(), "criar pasta");
}
export async function renameFolder(db: Db, userId: string, id: string, name: string): Promise<void> {
  unwrap(await db.from("note_folders").update({ name }).eq("id", id).eq("user_id", userId).select("id").single(), "renomear pasta");
}
/** Excluir pasta não exclui as anotações: elas ficam sem pasta. */
export async function deleteFolder(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("note_folders").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir pasta");
}

/** Últimas anotações (painel). */
export async function listRecentNotes(db: Db, userId: string, limit = 4): Promise<Pick<Note, "id" | "title" | "content">[]> {
  return unwrap(
    await db.from("notes").select("id, title, content").eq("user_id", userId).is("deleted_at", null).is("archived_at", null).order("pinned", { ascending: false }).order("updated_at", { ascending: false }).limit(limit),
    "listar anotações recentes",
  ) as Pick<Note, "id" | "title" | "content">[];
}
