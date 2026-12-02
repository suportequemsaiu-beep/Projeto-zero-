import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dataContext } from "@/lib/data/server";
import { getNote, listFolders } from "@/features/notes/repo";
import { NoteEditor } from "@/features/notes/components/note-editor";
import { displayTitle } from "@/features/notes/logic";

export const metadata: Metadata = { title: "Anotação" };

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db, user } = await dataContext();
  const [note, folders] = await Promise.all([getNote(db, user.id, id), listFolders(db, user.id)]);
  if (!note) notFound();
  return (
    <div className="page">
      <h1 className="visually-hidden">{displayTitle(note)}</h1>
      <NoteEditor key={note.id} note={note} folders={folders} />
    </div>
  );
}
