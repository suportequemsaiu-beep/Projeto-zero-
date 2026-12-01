"use client";

import { useState } from "react";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { IconClose, IconPlus } from "@/components/icons";
import type { PlannerCategory } from "@/features/planner/categories";
import { createTaskAction, updateTaskAction } from "../actions";
import { PRIORITY_LABEL, STATUS_LABEL, TASK_PRIORITIES, TASK_STATUSES, type Task } from "../types";

export function TaskForm({
  task,
  categories,
  defaultDueDate,
  onDone,
}: {
  task?: Task;
  categories: PlannerCategory[];
  defaultDueDate?: string;
  onDone: () => void;
}) {
  const [state, action] = useFormAction(task ? updateTaskAction : createTaskAction, { onSuccess: onDone });
  const [subtasks, setSubtasks] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [hasDate, setHasDate] = useState(Boolean(task?.dueDate ?? defaultDueDate));
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};

  function addDraft() {
    const t = draft.trim();
    if (!t) return;
    setSubtasks((s) => [...s, t]);
    setDraft("");
  }

  return (
    <form action={action} className="stack" noValidate>
      {task ? <input type="hidden" name="id" value={task.id} /> : null}
      <TextField
        label="Título"
        name="title"
        required
        maxLength={200}
        autoFocus={!task}
        defaultValue={v.title ?? task?.title}
        error={fe.title}
      />
      <TextAreaField
        label="Descrição"
        name="description"
        maxLength={5000}
        rows={3}
        defaultValue={v.description ?? task?.description ?? ""}
        error={fe.description}
      />
      <div className="form-grid">
        <TextField
          label="Prazo"
          name="dueDate"
          type="date"
          defaultValue={v.dueDate ?? task?.dueDate ?? defaultDueDate ?? ""}
          onChange={(e) => setHasDate(Boolean(e.currentTarget.value))}
          error={fe.dueDate}
        />
        <TextField
          label="Horário (opcional)"
          name="dueTime"
          type="time"
          disabled={!hasDate}
          defaultValue={v.dueTime ?? task?.dueTime ?? ""}
          error={fe.dueTime}
        />
      </div>
      <div className="form-grid">
        <SelectField label="Prioridade" name="priority" defaultValue={v.priority ?? task?.priority ?? "normal"} error={fe.priority}>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABEL[p]}
            </option>
          ))}
        </SelectField>
        <SelectField label="Categoria" name="categoryId" defaultValue={v.categoryId ?? task?.categoryId ?? ""} error={fe.categoryId}>
          <option value="">Sem categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
        {task ? (
          <SelectField label="Estado" name="status" defaultValue={v.status ?? task.status} error={fe.status}>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </SelectField>
        ) : (
          <input type="hidden" name="status" value="pending" />
        )}
      </div>

      {!task ? (
        <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, ["--gap" as string]: "0.5rem" }}>
          <legend className="field-label" style={{ marginBottom: "0.35rem" }}>
            Subtarefas
          </legend>
          {subtasks.map((s, i) => (
            <div key={`${s}-${i}`} className="row" style={{ flexWrap: "nowrap" }}>
              <input type="hidden" name="subtasks" value={s} />
              <span style={{ flex: 1 }}>{s}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Remover subtarefa ${s}`}
                onClick={() => setSubtasks((list) => list.filter((_, j) => j !== i))}
              >
                <IconClose />
              </button>
            </div>
          ))}
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <input
              className="input"
              aria-label="Nova subtarefa"
              placeholder="Adicionar subtarefa"
              value={draft}
              maxLength={200}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addDraft();
                }
              }}
            />
            <button type="button" className="btn" onClick={addDraft} aria-label="Adicionar subtarefa">
              <IconPlus width={18} height={18} />
            </button>
          </div>
          {fe.subtasks ? <span className="field-error">{fe.subtasks[0]}</span> : null}
        </fieldset>
      ) : null}

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>{task ? "Salvar alterações" : "Criar tarefa"}</SubmitButton>
      </div>
    </form>
  );
}
