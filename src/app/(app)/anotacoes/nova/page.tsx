import type { Metadata } from "next";
import { dataContext } from "@/lib/data/server";
import { listFolders } from "@/features/notes/repo";
import { NoteEditor } from "@/features/notes/components/note-editor";

export const metadata: Metadata = { title: "Nova anotação" };

export default async function NewNotePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { db, user } = await dataContext();
  const folders = await listFolders(db, user.id);
  const pasta = typeof sp.pasta === "string" && folders.some((f) => f.id === sp.pasta) ? sp.pasta : undefined;
  return (
    <div className="page">
      <h1 className="visually-hidden">Nova anotação</h1>
      <NoteEditor folders={folders} defaultFolderId={pasta} />
    </div>
  );
}
