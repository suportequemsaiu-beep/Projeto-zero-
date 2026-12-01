"use client";

import { useState } from "react";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { IconClose, IconPlus } from "@/components/icons";
import type { PlannerCategory } from "@/features/planner/categories";
import { createGoalAction, updateGoalAction } from "../actions";
import { GOAL_STATUS_LABEL, GOAL_STATUSES, type Goal, type ProgressMode } from "../types";

export function GoalForm({ goal, categories, onDone }: { goal?: Goal; categories: PlannerCategory[]; onDone: () => void }) {
  const [state, action] = useFormAction(goal ? updateGoalAction : createGoalAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const [mode, setMode] = useState<ProgressMode>(goal?.progressMode ?? "steps");
  // Após erro de validação o React reinicia o formulário: os padrões seguem o estado atual.
  const [steps, setSteps] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const addDraft = () => {
    const t = draft.trim();
    if (t) setSteps((s) => [...s, t]);
    setDraft("");
  };

  return (
    <form action={action} className="stack" noValidate>
      {goal ? <input type="hidden" name="id" value={goal.id} /> : null}
      <TextField label="Meta" name="title" required maxLength={160} autoFocus={!goal} defaultValue={v.title ?? goal?.title} error={fe.title} />
      <TextAreaField label="Por que é importante / detalhes" name="description" rows={3} maxLength={5000} defaultValue={v.description ?? goal?.description ?? ""} error={fe.description} />
      <div className="form-grid">
        <TextField label="Prazo (opcional)" name="dueDate" type="date" defaultValue={v.dueDate ?? goal?.dueDate ?? ""} error={fe.dueDate} />
        <SelectField label="Categoria" name="categoryId" defaultValue={v.categoryId ?? goal?.categoryId ?? ""} error={fe.categoryId}>
          <option value="">Sem categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
        {goal ? (
          <SelectField label="Situação" name="status" defaultValue={v.status ?? goal.status} error={fe.status}>
            {GOAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {GOAL_STATUS_LABEL[s]}
              </option>
            ))}
          </SelectField>
        ) : (
          <input type="hidden" name="status" value="active" />
        )}
      </div>

      <div className="field">
        <span className="field-label">Como medir o progresso</span>
        <div className="segmented" role="radiogroup" aria-label="Como medir o progresso">
          {(["steps", "manual"] as const).map((m) => (
            <label key={m} className="segmented-option">
              <input type="radio" name="progressMode" value={m} defaultChecked={mode === m} onChange={() => setMode(m)} />
              <span>{m === "steps" ? "Por etapas" : "Percentual manual"}</span>
            </label>
          ))}
        </div>
      </div>
      {mode === "manual" ? (
        <TextField label="Progresso atual (%)" name="manualProgress" type="number" inputMode="numeric" min={0} max={100} defaultValue={v.manualProgress ?? goal?.manualProgress ?? 0} error={fe.manualProgress} />
      ) : (
        <input type="hidden" name="manualProgress" value={goal?.manualProgress ?? 0} />
      )}

      {!goal && mode === "steps" ? (
        <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, ["--gap" as string]: "0.5rem" }}>
          <legend className="field-label" style={{ marginBottom: "0.35rem" }}>
            Etapas
          </legend>
          {steps.map((s, i) => (
            <div key={`${s}-${i}`} className="row" style={{ flexWrap: "nowrap" }}>
              <input type="hidden" name="steps" value={s} />
              <span style={{ flex: 1 }}>{s}</span>
              <button type="button" className="icon-btn" aria-label={`Remover etapa ${s}`} onClick={() => setSteps((l) => l.filter((_, j) => j !== i))}>
                <IconClose />
              </button>
            </div>
          ))}
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <input
              className="input"
              aria-label="Nova etapa"
              placeholder="Adicionar etapa"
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
            <button type="button" className="btn" onClick={addDraft} aria-label="Adicionar etapa">
              <IconPlus width={18} height={18} />
            </button>
          </div>
          {fe.steps ? <span className="field-error">{fe.steps[0]}</span> : null}
        </fieldset>
      ) : null}

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>{goal ? "Salvar alterações" : "Criar meta"}</SubmitButton>
      </div>
    </form>
  );
}
