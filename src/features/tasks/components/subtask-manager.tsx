"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/icons";
import { addSubtaskAction, deleteSubtaskAction, setSubtaskDoneAction } from "../actions";
import type { Subtask } from "../types";

export function SubtaskManager({ taskId, subtasks }: { taskId: string; subtasks: Subtask[] }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [draft, setDraft] = useState("");
  const [optimistic, apply] = useOptimistic(subtasks, (list, change: { id: string; done?: boolean; removed?: boolean }) =>
    change.removed ? list.filter((s) => s.id !== change.id) : list.map((s) => (s.id === change.id ? { ...s, done: change.done ?? s.done } : s)),
  );

  function run(p: Promise<{ ok: boolean; message?: string }>) {
    p.then((r) => {
      if (!r.ok) toast.show(r.message ?? "Não foi possível salvar.", { tone: "error" });
    });
    return p;
  }

  return (
    <section className="stack" style={{ ["--gap" as string]: "0.5rem" }} aria-label="Subtarefas" aria-busy={pending}>
      <h3>Subtarefas</h3>
      {optimistic.length === 0 ? <p className="muted">Nenhuma subtarefa.</p> : null}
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
                    await run(setSubtaskDoneAction(s.id, done));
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
              aria-label={`Excluir subtarefa ${s.title}`}
              onClick={() =>
                start(async () => {
                  apply({ id: s.id, removed: true });
                  await run(deleteSubtaskAction(s.id));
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
          const title = draft.trim();
          if (!title) return;
          start(async () => {
            const r = await run(addSubtaskAction(taskId, title));
            if (r.ok) setDraft("");
          });
        }}
      >
        <input
          className="input"
          aria-label="Nova subtarefa"
          placeholder="Adicionar subtarefa"
          maxLength={200}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="btn" aria-label="Adicionar subtarefa" disabled={pending}>
          <IconPlus width={18} height={18} />
        </button>
      </form>
    </section>
  );
}
