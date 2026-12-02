"use client";

import { useState } from "react";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { weekdayOrder, WEEKDAYS_SHORT, type WeekStart } from "@/lib/dates";
import type { PlannerCategory } from "@/features/planner/categories";
import { createHabitAction, updateHabitAction } from "../actions";
import { FREQUENCY_LABEL, HABIT_FREQUENCIES, type Habit, type HabitFrequency, type HabitTracking } from "../types";

export function HabitForm({
  habit,
  categories,
  weekStartsOn,
  onDone,
}: {
  habit?: Habit;
  categories: PlannerCategory[];
  weekStartsOn: WeekStart;
  onDone: () => void;
}) {
  const [state, action, , version] = useFormAction(habit ? updateHabitAction : createHabitAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const [frequency, setFrequency] = useState<HabitFrequency>(habit?.frequency ?? "daily");
  const [tracking, setTracking] = useState<HabitTracking>(habit?.tracking ?? "check");

  return (
    <form action={action} className="stack" noValidate>
      {habit ? <input type="hidden" name="id" value={habit.id} /> : null}
      <TextField label="Nome do hábito" name="title" required maxLength={120} autoFocus={!habit} defaultValue={v.title ?? habit?.title} error={fe.title} />
      <TextAreaField label="Descrição" name="description" rows={2} maxLength={2000} defaultValue={v.description ?? habit?.description ?? ""} error={fe.description} />

      <SelectField key={`frequency-${version}`} label="Frequência" name="frequency" defaultValue={frequency} onChange={(e) => setFrequency(e.target.value as HabitFrequency)} error={fe.frequency}>
        {HABIT_FREQUENCIES.map((f) => (
          <option key={f} value={f}>
            {FREQUENCY_LABEL[f]}
          </option>
        ))}
      </SelectField>

      {frequency === "custom" ? (
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field-label">Dias da semana</legend>
          <div className="row" style={{ ["--gap" as string]: "0.35rem" }}>
            {weekdayOrder(weekStartsOn).map((i) => (
              <label key={i} className="chip-toggle">
                <input type="checkbox" name="weekdays" value={i} defaultChecked={habit?.weekdays.includes(i)} />
                <span>{WEEKDAYS_SHORT[i]}</span>
              </label>
            ))}
          </div>
          {fe.weekdays ? <span className="field-error">{fe.weekdays[0]}</span> : null}
        </fieldset>
      ) : null}
      {frequency === "weekly" ? (
        <TextField label="Vezes por semana" name="timesPerWeek" type="number" inputMode="numeric" min={1} max={7} defaultValue={v.timesPerWeek ?? habit?.timesPerWeek ?? 3} error={fe.timesPerWeek} />
      ) : null}
      {frequency === "interval" ? (
        <TextField label="A cada quantos dias" name="intervalDays" type="number" inputMode="numeric" min={2} max={365} defaultValue={v.intervalDays ?? habit?.intervalDays ?? 2} error={fe.intervalDays} />
      ) : null}

      <div className="field">
        <span className="field-label">Como registrar</span>
        <div className="segmented" role="radiogroup" aria-label="Como registrar">
          {(["check", "quantity"] as const).map((t) => (
            <label key={t} className="segmented-option">
              <input type="radio" name="tracking" value={t} defaultChecked={tracking === t} onChange={() => setTracking(t)} />
              <span>{t === "check" ? "Feito / não feito" : "Quantidade"}</span>
            </label>
          ))}
        </div>
      </div>
      {tracking === "quantity" ? (
        <div className="form-grid">
          <TextField label="Meta por dia" name="target" inputMode="decimal" defaultValue={v.target ?? habit?.target ?? ""} error={fe.target} />
          <TextField label="Unidade" name="unit" placeholder="copos, páginas, min" maxLength={32} defaultValue={v.unit ?? habit?.unit ?? ""} error={fe.unit} />
        </div>
      ) : null}

      <SelectField key={`categoryId-${version}`} label="Categoria" name="categoryId" defaultValue={v.categoryId ?? habit?.categoryId ?? ""} error={fe.categoryId}>
        <option value="">Sem categoria</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>{habit ? "Salvar alterações" : "Criar hábito"}</SubmitButton>
      </div>
    </form>
  );
}
