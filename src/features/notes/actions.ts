"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, optionalUuid, requiredText, runAction, uuid } from "@/lib/data/actions";
import { DataError } from "@/lib/data/server";
import * as repo from "./repo";
import { parseTags } from "./logic";

const noteFields = {
  title: z.string().max(160, "Título muito longo (máx. 160).").transform((v) => v.trim()),
  content: z.string().max(100_000, "Anotação muito longa (máx. 100 mil caracteres)."),
  folderId: optionalUuid,
  tags: z
    .string()
    .optional()
    .transform((v) => parseTags(v ?? ""))
    .pipe(z.array(z.string()).max(20, "No máximo 20 etiquetas.")),
};

const createSchema = z.object(noteFields).refine((v) => v.title || v.content.trim(), { path: ["content"], message: "Escreva algo antes de salvar." });
const updateSchema = z
  .object({ ...noteFields, id: uuid, version: z.coerce.number().int().positive() })
  .refine((v) => v.title || v.content.trim(), { path: ["content"], message: "Escreva algo antes de salvar." });

function revalidateNotes(id?: string) {
  revalidatePath("/anotacoes");
  if (id) revalidatePath(`/anotacoes/${id}`);
  revalidatePath("/inicio");
}

export type SaveNoteState = ActionState & { id?: string; version?: number };

export async function saveNoteAction(_prev: SaveNoteState, formData: FormData): Promise<SaveNoteState> {
  const input = formToObject(formData);
  let saved: { id: string; version: number } | undefined;
  const r = input.id
    ? await runAction(updateSchema, input, async ({ db, user, data }) => {
        const version = await repo.updateNote(db, user.id, data.id, data.version, {
          title: data.title,
          content: data.content,
          folderId: data.folderId,
          tags: data.tags,
        });
        saved = { id: data.id, version };
        revalidateNotes(data.id);
        return "Anotação salva.";
      })
    : await runAction(createSchema, input, async ({ db, user, data }) => {
        const id = await repo.createNote(db, user.id, data);
        saved = { id, version: 1 };
        revalidateNotes();
        return "Anotação criada.";
      });
  return { ...r, ...saved };
}

const flagSchema = z.object({
  id: uuid,
  version: z.number().int().positive(),
  flag: z.enum(["favorite", "deleted"]),
  on: z.boolean(),
});

export async function setNoteFlagAction(id: string, version: number, flag: "favorite" | "deleted", on: boolean): Promise<ActionState & { version?: number }> {
  let version2: number | undefined;
  const r = await runAction(flagSchema, { id, version, flag, on }, async ({ db, user, data }) => {
    version2 =
      data.flag === "favorite"
        ? await repo.setNoteFavorite(db, user.id, data.id, data.version, data.on)
        : await repo.setNoteTrashed(db, data.id, data.version, data.on);
    revalidateNotes(data.id);
    const msgs = {
      favorite: ["Adicionada às favoritas.", "Removida das favoritas."],
      deleted: ["Movida para a lixeira.", "Anotação restaurada."],
    } as const;
    return msgs[data.flag][data.on ? 0 : 1];
  });
  return { ...r, version: version2 };
}

export async function purgeNoteAction(id: string, version: number): Promise<ActionState> {
  return runAction(z.object({ id: uuid, version: z.number().int().positive() }), { id, version }, async ({ db, data }) => {
    await repo.purgeNote(db, data.id, data.version);
    revalidateNotes();
    return "Anotação excluída definitivamente.";
  });
}

const folderName = requiredText(60, "Dê um nome à pasta.");

async function friendlyFolder<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof DataError && e.code === "23505") throw new DataError("Já existe uma pasta com esse nome.");
    throw e;
  }
}

export async function createFolderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(z.object({ name: folderName }), formToObject(formData), async ({ db, user, data }) => {
    await friendlyFolder(() => repo.createFolder(db, user.id, data.name));
    revalidateNotes();
    return "Pasta criada.";
  });
}

export async function renameFolderAction(id: string, name: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid, name: folderName }), { id, name }, async ({ db, user, data }) => {
    await friendlyFolder(() => repo.renameFolder(db, user.id, data.id, data.name));
    revalidateNotes();
    return "Pasta renomeada.";
  });
}

export async function deleteFolderAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteFolder(db, user.id, data.id);
    revalidateNotes();
    return "Pasta excluída. As anotações dela ficaram sem pasta.";
  });
}
