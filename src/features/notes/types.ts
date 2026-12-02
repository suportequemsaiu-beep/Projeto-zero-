export interface NoteFolder {
  id: string;
  name: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
  pinned: boolean;
  favorite: boolean;
  archivedAt: string | null;
  deletedAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type NoteView = "todas" | "favoritas" | "arquivadas" | "lixeira";

export interface NoteFilters {
  view: NoteView;
  q?: string;
  folderId?: string;
  tag?: string;
}
