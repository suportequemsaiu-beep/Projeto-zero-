"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { IconArchive, IconChevronLeft, IconPin, IconRestore, IconStar, IconTrash } from "@/components/icons";
import { initialActionState } from "@/lib/action-state";
import { saveNoteAction, setNoteFlagAction, type SaveNoteState } from "../actions";
import type { Note, NoteFolder } from "../types";

export function NoteEditor({ note, folders, defaultFolderId }: { note?: Note; folders: NoteFolder[]; defaultFolderId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, saving] = useActionState<SaveNoteState, FormData>(saveNoteAction, initialActionState);
  const [version, setVersion] = useState(note?.version ?? 0);
  const [dirty, setDirty] = useState(false);
  const [flags, setFlags] = useState({ pinned: note?.pinned ?? false, favorite: note?.favorite ?? false });
  const [busy, start] = useTransition();
  const handled = useRef<SaveNoteState>(initialActionState);
  const v = state.values ?? {};

  // Ajuste de estado derivado do resultado da ação (padrão "estado anterior" do React).
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.ok && state.id) {
      setDirty(false);
      if (state.version) setVersion(state.version);
    }
  }

  // Efeitos externos: aviso e navegação.
  useEffect(() => {
    if (state === handled.current) return;
    handled.current = state;
    if (state.ok && state.id) {
      toast.show(state.message ?? "Salvo.");
      if (!note) router.replace(`/anotacoes/${state.id}`);
    } else if (!state.ok && state.message && !state.fieldErrors) {
      toast.show(state.message, { tone: "error", duration: 8000 });
    }
  }, [state, note, router, toast]);

  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);

  function flag(f: "pinned" | "favorite" | "archived" | "deleted", on: boolean) {
    if (!note) return;
    if (dirty && (f === "archived" || f === "deleted") && !window.confirm("Há alterações não salvas. Continuar mesmo assim?")) return;
    start(async () => {
      const r = await setNoteFlagAction(note.id, version, f, on);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error", duration: r.ok ? undefined : 8000 });
      if (!r.ok) return;
      if (r.version) setVersion(r.version);
      if (f === "pinned" || f === "favorite") setFlags((s) => ({ ...s, [f]: on }));
      if (f === "archived" || f === "deleted") {
        setDirty(false);
        router.push("/anotacoes");
      }
    });
  }

  const trashed = Boolean(note?.deletedAt);

  return (
    <form
      ref={formRef}
      action={action}
      className="note-editor stack"
      onChange={() => setDirty(true)}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
          e.preventDefault();
          formRef.current?.requestSubmit();
        }
      }}
    >
      {note ? (
        <>
          <input type="hidden" name="id" value={note.id} />
          <input type="hidden" name="version" value={version} />
        </>
      ) : null}
      <div className="row-between">
        <Link href="/anotacoes" className="btn btn-ghost" onClick={(e) => dirty && !window.confirm("Sair sem salvar as alterações?") && e.preventDefault()}>
          <IconChevronLeft width={18} height={18} /> Anotações
        </Link>
        <div className="row" style={{ ["--gap" as string]: "0.25rem" }}>
          {note && !trashed ? (
            <>
              <button type="button" className="icon-btn" aria-pressed={flags.pinned} aria-label={flags.pinned ? "Desafixar" : "Fixar no topo"} disabled={busy} onClick={() => flag("pinned", !flags.pinned)}>
                <IconPin />
              </button>
              <button type="button" className="icon-btn" aria-pressed={flags.favorite} aria-label={flags.favorite ? "Remover das favoritas" : "Favoritar"} disabled={busy} onClick={() => flag("favorite", !flags.favorite)}>
                <IconStar />
              </button>
              <button type="button" className="icon-btn" aria-label={note.archivedAt ? "Desarquivar" : "Arquivar"} disabled={busy} onClick={() => flag("archived", !note.archivedAt)}>
                {note.archivedAt ? <IconRestore /> : <IconArchive />}
              </button>
              <button type="button" className="icon-btn" aria-label="Mover para a lixeira" disabled={busy} onClick={() => flag("deleted", true)}>
                <IconTrash />
              </button>
            </>
          ) : null}
          {trashed ? (
            <button type="button" className="btn" disabled={busy} onClick={() => flag("deleted", false)}>
              <IconRestore width={18} height={18} /> Restaurar
            </button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Salvando…" : "Salvar"}
            </button>
          )}
        </div>
      </div>

      {trashed ? <p className="alert alert-warning">Esta anotação está na lixeira. Restaure para editar.</p> : null}

      <input
        className="note-title"
        name="title"
        aria-label="Título"
        placeholder="Título"
        maxLength={200}
        defaultValue={v.title ?? note?.title ?? ""}
        readOnly={trashed}
        autoFocus={!note}
      />
      <textarea
        className="note-content"
        name="content"
        aria-label="Conteúdo"
        placeholder="Escreva aqui…"
        maxLength={100_000}
        defaultValue={v.content ?? note?.content ?? ""}
        readOnly={trashed}
        aria-invalid={Boolean(state.fieldErrors?.content) || undefined}
      />
      {state.fieldErrors?.content ? <p className="field-error">{state.fieldErrors.content[0]}</p> : null}

      <div className="form-grid">
        <label className="field">
          <span className="field-label">Pasta</span>
          <select className="select" name="folderId" defaultValue={v.folderId ?? note?.folderId ?? defaultFolderId ?? ""} disabled={trashed}>
            <option value="">Sem pasta</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Etiquetas</span>
          <input className="input" name="tags" placeholder="ideias, casa, viagem" defaultValue={v.tags ?? note?.tags.join(", ") ?? ""} readOnly={trashed} />
          {state.fieldErrors?.tags ? <span className="field-error">{state.fieldErrors.tags[0]}</span> : <span className="field-hint">Separe por vírgula.</span>}
        </label>
      </div>
      <p className="muted" style={{ fontSize: "0.8rem" }} aria-live="polite">
        {dirty ? "Alterações não salvas · Ctrl+S salva" : note ? `Atualizada em ${new Date(note.updatedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : ""}
      </p>
    </form>
  );
}
