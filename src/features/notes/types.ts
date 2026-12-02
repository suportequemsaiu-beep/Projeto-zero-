export interface NoteFolder {
  id: string;
  name: string;
}

export interface Note {
  id: string;
  /** "" quando a nota não tem título (no banco: NULL). */
  title: string;
  /** Texto puro (notes.content_text). O documento estruturado fica em content_doc. */
  content: string;
  folderId: string | null;
  tags: string[];
  favorite: boolean;
  deletedAt: string | null;
  /** Até quando dá para restaurar da lixeira (notes.trash_expires_at). */
  trashExpiresAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type NoteView = "todas" | "favoritas" | "lixeira";

export interface NoteFilters {
  view: NoteView;
  q?: string;
  folderId?: string;
  tag?: string;
}
