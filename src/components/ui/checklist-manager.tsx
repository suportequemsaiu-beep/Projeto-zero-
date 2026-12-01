"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/icons";
import type { ActionState } from "@/lib/action-state";

export interface ChecklistItem {
  id: string;
  title: string;
  done: boolean;
}

/** Lista marcável com adicionar/remover (subtarefas, etapas de metas). */
export function ChecklistManager({
  items,
  title,
  noun,
  onAdd,
  onToggle,
  onDelete,
}: {
  items: ChecklistItem[];
  /** "Subtarefas" */
  title: string;
  /** "subtarefa" */
  noun: string;
  onAdd: (title: string) => Promise<ActionState>;
  onToggle: (id: string, done: boolean) => Promise<ActionState>;
  onDelete: (id: string) => Promise<ActionState>;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [draft, setDraft] = useState("");
  const [optimistic, apply] = useOptimistic(items, (list, change: { id: string; done?: boolean; removed?: boolean }) =>
    change.removed ? list.filter((s) => s.id !== change.id) : list.map((s) => (s.id === change.id ? { ...s, done: change.done ?? s.done } : s)),
  );

  async function run(p: Promise<ActionState>) {
    const r = await p;
    if (!r.ok) toast.show(r.message ?? "Não foi possível salvar.", { tone: "error" });
    return r;
  }

  return (
    <section className="stack" style={{ ["--gap" as string]: "0.5rem" }} aria-label={title} aria-busy={pending}>
      <h3>{title}</h3>
      {optimistic.length === 0 ? <p className="muted">Nenhuma {noun}.</p> : null}
      <ul className="list">
        {optimistic.map((s) => (
          <li key={s.id} className={`list-item ${s.done ? "is-done" : ""}`} style={{ minHeight: 48, padding: "0.25rem 0" }}>
            <label className="check" style={{ flex: 1 }}>
              <input
                type="checkbox"
                checked={s.done}
                onChange={(e) => {
                  const done = e.currentTarget.checked;
                  start(async () => {
                    apply({ id: s.id, done });
                    await run(onToggle(s.id, done));
                  });
                }}
              />
              <span className="list-item-title" style={{ fontWeight: 500 }}>
                {s.title}
              </span>
            </label>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Excluir ${noun} ${s.title}`}
              onClick={() =>
                start(async () => {
                  apply({ id: s.id, removed: true });
                  await run(onDelete(s.id));
                })
              }
            >
              <IconTrash />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="row"
        style={{ flexWrap: "nowrap" }}
        onSubmit={(e) => {
          e.preventDefault();
          const value = draft.trim();
          if (!value) return;
          start(async () => {
            const r = await run(onAdd(value));
            if (r.ok) setDraft("");
          });
        }}
      >
        <input className="input" aria-label={`Nova ${noun}`} placeholder={`Adicionar ${noun}`} maxLength={200} value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="btn" aria-label={`Adicionar ${noun}`} disabled={pending}>
          <IconPlus width={18} height={18} />
        </button>
      </form>
    </section>
  );
}
