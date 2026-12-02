"use client";

import { useState } from "react";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { IconClose, IconPlus } from "@/components/icons";
import type { PlannerCategory } from "@/features/planner/categories";
import { createGoalAction, updateGoalAction } from "../actions";
import { EDITABLE_GOAL_STATUSES, GOAL_STATUS_LABEL, GOAL_TYPE_LABEL, GOAL_TYPES, type Goal, type GoalType } from "../types";

const decimalText = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n).replace(".", ","));

export function GoalForm({ goal, categories, onDone }: { goal?: Goal; categories: PlannerCategory[]; onDone: () => void }) {
  const [state, action, , version] = useFormAction(goal ? updateGoalAction : createGoalAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const [type, setType] = useState<GoalType>(goal?.type ?? "milestones");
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
        <TextField label="Início" name="startsOn" type="date" defaultValue={v.startsOn ?? goal?.startsOn ?? ""} error={fe.startsOn} hint={goal ? undefined : "Em branco: hoje."} />
        <TextField label="Prazo (opcional)" name="dueDate" type="date" defaultValue={v.dueDate ?? goal?.dueDate ?? ""} error={fe.dueDate} />
        <SelectField key={`categoryId-${version}`} label="Categoria" name="categoryId" defaultValue={v.categoryId ?? goal?.categoryId ?? ""} error={fe.categoryId}>
          <option value="">Sem categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
        {goal ? (
          <SelectField key={`status-${version}`} label="Situação" name="status" defaultValue={v.status ?? (goal.status === "archived" ? "in_progress" : goal.status)} error={fe.status}>
            {EDITABLE_GOAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {GOAL_STATUS_LABEL[s]}
              </option>
            ))}
          </SelectField>
        ) : null}
      </div>

      {goal ? (
        <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
          Medida: {GOAL_TYPE_LABEL[goal.type]} (não muda depois de criada).
        </p>
      ) : (
        <div className="field">
          <span className="field-label">Como medir o progresso</span>
          <div className="segmented" role="radiogroup" aria-label="Como medir o progresso">
            {GOAL_TYPES.map((t) => (
              <label key={t} className="segmented-option">
                <input type="radio" name="type" value={t} defaultChecked={type === t} onChange={() => setType(t)} />
                <span>{GOAL_TYPE_LABEL[t]}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {type === "numeric" ? (
        <div className="form-grid">
          <TextField label="Alvo" name="targetValue" inputMode="decimal" placeholder="12" defaultValue={v.targetValue ?? decimalText(goal?.targetValue)} error={fe.targetValue} />
          <TextField label="Unidade" name="unit" placeholder="livros, km, %" maxLength={32} defaultValue={v.unit ?? goal?.unit ?? ""} error={fe.unit} />
        </div>
      ) : null}

      {!goal && type === "milestones" ? (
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
              maxLength={180}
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
