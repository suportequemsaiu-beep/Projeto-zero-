"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { IconFolder, IconNote, IconPin, IconPlus, IconRestore, IconSearch, IconStar, IconTrash } from "@/components/icons";
import { purgeNoteAction, setNoteFlagAction } from "../actions";
import { displayTitle, preview } from "../logic";
import type { Note, NoteFilters, NoteFolder } from "../types";
import { FolderManager } from "./folder-manager";

const VIEWS = [
  { id: "todas", label: "Todas" },
  { id: "favoritas", label: "Favoritas" },
  { id: "arquivadas", label: "Arquivadas" },
  { id: "lixeira", label: "Lixeira" },
] as const;

export function NotesBrowser({ notes, folders, tags, filters }: { notes: Note[]; folders: NoteFolder[]; tags: string[]; filters: NoteFilters }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const toast = useToast();
  const [, start] = useTransition();
  const [managing, setManaging] = useState(false);
  const folderName = new Map(folders.map((f) => [f.id, f.name]));
  const hasFilters = Boolean(filters.q || filters.folderId || filters.tag);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  function trashAction(n: Note, kind: "restore" | "purge") {
    if (kind === "purge" && !window.confirm(`Excluir “${displayTitle(n)}” definitivamente? Não será possível recuperar.`)) return;
    start(async () => {
      const r = kind === "restore" ? await setNoteFlagAction(n.id, n.version, "deleted", false) : await purgeNoteAction(n.id);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
    });
  }

  return (
    <>
      <div className="row-between">
        <div className="segmented" role="group" aria-label="Visão">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" aria-pressed={filters.view === v.id} onClick={() => setParam("visao", v.id === "todas" ? null : v.id)}>
              {v.label}
            </button>
          ))}
        </div>
        <div className="row">
          <button type="button" className="btn" onClick={() => setManaging(true)}>
            <IconFolder width={18} height={18} /> Pastas
          </button>
          <Link className="btn btn-primary" href={`/anotacoes/nova${filters.folderId ? `?pasta=${filters.folderId}` : ""}`}>
            <IconPlus width={18} height={18} /> Nova anotação
          </Link>
        </div>
      </div>

      <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))" }}>
        <div className="search">
          <IconSearch />
          <input
            className="input"
            type="search"
            aria-label="Buscar anotações"
            placeholder="Buscar no título e no texto"
            defaultValue={filters.q ?? ""}
            onKeyDown={(e) => e.key === "Enter" && setParam("q", e.currentTarget.value.trim() || null)}
            onBlur={(e) => (e.currentTarget.value.trim() || undefined) !== filters.q && setParam("q", e.currentTarget.value.trim() || null)}
          />
        </div>
        <select className="select" aria-label="Filtrar por pasta" value={filters.folderId ?? ""} onChange={(e) => setParam("pasta", e.target.value || null)}>
          <option value="">Todas as pastas</option>
          {folders.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>
      {tags.length ? (
        <div className="row" role="group" aria-label="Etiquetas" style={{ ["--gap" as string]: "0.35rem" }}>
          {tags.map((t) => (
            <button key={t} type="button" className={`chip ${filters.tag === t ? "chip-accent" : ""}`} aria-pressed={filters.tag === t} onClick={() => setParam("etiqueta", filters.tag === t ? null : t)}>
              #{t}
            </button>
          ))}
        </div>
      ) : null}

      {filters.view === "lixeira" && notes.length ? (
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          Anotações na lixeira podem ser restauradas ou excluídas definitivamente. Nada é apagado automaticamente.
        </p>
      ) : null}

      {notes.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<IconNote />}
            title={hasFilters ? "Nada encontrado" : filters.view === "lixeira" ? "Lixeira vazia" : filters.view === "favoritas" ? "Nenhuma favorita" : filters.view === "arquivadas" ? "Nada arquivado" : "Nenhuma anotação ainda"}
            action={
              filters.view === "todas" && !hasFilters ? (
                <Link className="btn btn-primary" href="/anotacoes/nova">
                  Escrever a primeira
                </Link>
              ) : hasFilters ? (
                <button type="button" className="btn" onClick={() => router.replace(`${pathname}${filters.view !== "todas" ? `?visao=${filters.view}` : ""}`)}>
                  Limpar filtros
                </button>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((n) => (
            <article key={n.id} className="card card-compact note-card" data-testid="note-card">
              <Link href={`/anotacoes/${n.id}`} className="note-card-link">
                <span className="row-between" style={{ flexWrap: "nowrap" }}>
                  <span className="card-title" style={{ fontSize: "1.05rem" }}>
                    {displayTitle(n)}
                  </span>
                  <span className="row" style={{ ["--gap" as string]: "0.2rem", color: "var(--c-accent)", flexShrink: 0 }}>
                    {n.pinned ? <IconPin width={16} height={16} aria-label="Fixada" /> : null}
                    {n.favorite ? <IconStar width={16} height={16} aria-label="Favorita" /> : null}
                  </span>
                </span>
                <span className="muted note-card-preview">{preview(n) || " "}</span>
                <span className="list-item-meta" style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  {n.folderId && folderName.get(n.folderId) ? <span>{folderName.get(n.folderId)}</span> : null}
                  {n.tags.slice(0, 4).map((t) => (
                    <span key={t}>#{t}</span>
                  ))}
                  <span>{new Date(n.updatedAt).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}</span>
                </span>
              </Link>
              {filters.view === "lixeira" ? (
                <div className="row" style={{ marginTop: "0.5rem" }}>
                  <button type="button" className="btn" onClick={() => trashAction(n, "restore")}>
                    <IconRestore width={16} height={16} /> Restaurar
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => trashAction(n, "purge")}>
                    <IconTrash width={16} height={16} /> Excluir definitivamente
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <Sheet open={managing} onClose={() => setManaging(false)} title="Pastas">
        <FolderManager folders={folders} />
      </Sheet>
    </>
  );
}
