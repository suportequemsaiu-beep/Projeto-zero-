import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { dataContext } from "@/lib/data/server";
import { listFolders, listNotes, listTags } from "@/features/notes/repo";
import { NotesBrowser } from "@/features/notes/components/notes-browser";
import type { NoteFilters, NoteView } from "@/features/notes/types";

export const metadata: Metadata = { title: "Anotações" };

const VIEWS: NoteView[] = ["todas", "favoritas", "arquivadas", "lixeira"];
const UUID = /^[0-9a-f-]{36}$/i;

export default async function NotesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const filters: NoteFilters = {
    view: VIEWS.includes(one("visao") as NoteView) ? (one("visao") as NoteView) : "todas",
    q: one("q")?.slice(0, 80) || undefined,
    folderId: UUID.test(one("pasta") ?? "") ? one("pasta") : undefined,
    tag: one("etiqueta")?.slice(0, 30) || undefined,
  };
  const { db, user } = await dataContext();
  const [notes, folders, tags] = await Promise.all([listNotes(db, user.id, filters), listFolders(db, user.id), listTags(db, user.id)]);
  return (
    <div className="page">
      <PageHeader eyebrow="Ideias" title="Anotações" description="Pensamentos, listas e lembretes — organizados em pastas e etiquetas." />
      <NotesBrowser notes={notes} folders={folders} tags={tags} filters={filters} />
    </div>
  );
}
