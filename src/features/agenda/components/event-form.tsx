"use client";

import { useState } from "react";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { addDays, dateOfInstant, timeOfInstant, type DateOnly } from "@/lib/dates";
import type { PlannerCategory } from "@/features/planner/categories";
import { createEventAction, updateEventAction } from "../actions";
import { RECURRENCE_LABEL, RECURRENCES, REMINDER_OPTIONS, type CalendarEvent, type Recurrence } from "../types";

function nextHalfHour(): string {
  const d = new Date();
  const m = d.getMinutes() < 30 ? 30 : 60;
  d.setMinutes(m, 0, 0);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function plusHour(t: string): string {
  const [h, m] = t.split(":").map(Number);
  return `${String(Math.min(23, h + 1)).padStart(2, "0")}:${String(h + 1 > 23 ? 59 : m).padStart(2, "0")}`;
}

export function EventForm({
  event,
  categories,
  defaultDate,
  tz,
  onDone,
}: {
  event?: CalendarEvent;
  categories: PlannerCategory[];
  defaultDate: DateOnly;
  tz: string;
  onDone: () => void;
}) {
  const [state, action, , version] = useFormAction(event ? updateEventAction : createEventAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const [allDay, setAllDay] = useState(event?.allDay ?? false);
  const [recurrence, setRecurrence] = useState<Recurrence>(event?.recurrence ?? "none");
  const t0 = nextHalfHour();
  const init = event
    ? {
        startDate: dateOfInstant(event.startsAt, tz),
        startTime: event.allDay ? "" : timeOfInstant(event.startsAt, tz),
        endDate: dateOfInstant(event.endsAt, tz),
        endTime: event.allDay ? "" : timeOfInstant(event.endsAt, tz),
      }
    : { startDate: defaultDate, startTime: t0, endDate: t0 === "00:00" ? addDays(defaultDate, 1) : defaultDate, endTime: plusHour(t0) };
  const reminders = new Set(event?.reminders ?? [30]);

  return (
    <form action={action} className="stack" noValidate>
      {event ? <input type="hidden" name="id" value={event.id} /> : null}
      {event && event.recurrence !== "none" ? (
        <p className="alert alert-warning" style={{ margin: 0 }}>
          Evento repetido: as alterações valem para todas as repetições.
        </p>
      ) : null}
      <TextField label="Título" name="title" required maxLength={160} autoFocus={!event} defaultValue={v.title ?? event?.title} error={fe.title} />
      <label className="check">
        <input type="checkbox" name="allDay" defaultChecked={allDay} onChange={(e) => setAllDay(e.currentTarget.checked)} />
        <span>Dia inteiro</span>
      </label>
      <div className="form-grid">
        <TextField label="Início" name="startDate" type="date" required defaultValue={v.startDate ?? init.startDate} error={fe.startDate} />
        {!allDay ? <TextField label="Hora de início" name="startTime" type="time" defaultValue={v.startTime ?? init.startTime} error={fe.startTime} /> : null}
        <TextField label="Término" name="endDate" type="date" required defaultValue={v.endDate ?? init.endDate} error={fe.endDate} />
        {!allDay ? <TextField label="Hora de término" name="endTime" type="time" defaultValue={v.endTime ?? init.endTime} error={fe.endTime} /> : null}
      </div>
      <div className="form-grid">
        <SelectField key={`recurrence-${version}`} label="Repetir" name="recurrence" defaultValue={recurrence} onChange={(e) => setRecurrence(e.target.value as Recurrence)} error={fe.recurrence}>
          {RECURRENCES.map((r) => (
            <option key={r} value={r}>
              {RECURRENCE_LABEL[r]}
            </option>
          ))}
        </SelectField>
        {recurrence !== "none" ? (
          <TextField label="Repetir até (opcional)" name="recurrenceUntil" type="date" defaultValue={v.recurrenceUntil ?? event?.recurrenceUntil ?? ""} error={fe.recurrenceUntil} />
        ) : null}
      </div>
      <TextField label="Local" name="location" maxLength={300} defaultValue={v.location ?? event?.location ?? ""} error={fe.location} />
      <SelectField key={`categoryId-${version}`} label="Categoria" name="categoryId" defaultValue={v.categoryId ?? event?.categoryId ?? ""} error={fe.categoryId}>
        <option value="">Sem categoria</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label">Lembretes</legend>
        <div className="row" style={{ ["--gap" as string]: "0.35rem" }}>
          {REMINDER_OPTIONS.map((r) => (
            <label key={r.minutes} className="chip-toggle">
              <input type="checkbox" name="reminders" value={r.minutes} defaultChecked={reminders.has(r.minutes)} />
              <span>{r.label}</span>
            </label>
          ))}
        </div>
        <span className="field-hint">Os lembretes ficam salvos no evento. O envio de notificações ainda não está ativo nesta versão beta.</span>
      </fieldset>
      <TextAreaField label="Descrição" name="description" rows={3} maxLength={5000} defaultValue={v.description ?? event?.description ?? ""} error={fe.description} />
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>{event ? "Salvar alterações" : "Criar evento"}</SubmitButton>
      </div>
    </form>
  );
}
