"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, optionalText, optionalUuid, requiredText, runAction, uuid } from "@/lib/data/actions";
import { compareDates, isDateOnly, localToInstant } from "@/lib/dates";
import { getUserTimezone } from "@/features/planner/categories";
import * as repo from "./repo";
import { conflictsWith, expandAll } from "./logic";
import { RECURRENCES, REMINDER_OPTIONS } from "./types";

const date = (msg: string) => z.string({ error: msg }).refine(isDateOnly, msg);
const time = z
  .string()
  .optional()
  .transform((v) => v || "")
  .refine((v) => v === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), "Hora inválida.");
const ALLOWED_REMINDERS = REMINDER_OPTIONS.map((r) => r.minutes);

const eventSchema = z
  .object({
    title: requiredText(160, "Dê um título ao evento."),
    description: optionalText(5000),
    location: optionalText(300),
    allDay: z
      .string()
      .optional()
      .transform((v) => v === "on"),
    startDate: date("Informe a data de início."),
    startTime: time,
    endDate: date("Informe a data de término."),
    endTime: time,
    categoryId: optionalUuid,
    recurrence: z.enum(RECURRENCES),
    recurrenceUntil: z
      .string()
      .optional()
      .transform((v) => (v ? v : null))
      .refine((v) => v === null || isDateOnly(v), "Data inválida."),
    reminders: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .transform((v) => [...new Set((Array.isArray(v) ? v : v ? [v] : []).map(Number))])
      .pipe(z.array(z.number().refine((m) => ALLOWED_REMINDERS.includes(m), "Lembrete inválido."))),
  })
  .superRefine((v, ctx) => {
    if (!v.allDay) {
      if (!v.startTime) ctx.addIssue({ code: "custom", path: ["startTime"], message: "Informe o horário de início." });
      if (!v.endTime) ctx.addIssue({ code: "custom", path: ["endTime"], message: "Informe o horário de término." });
    }
    const startKey = `${v.startDate}T${v.allDay ? "00:00" : v.startTime}`;
    const endKey = `${v.endDate}T${v.allDay ? "00:00" : v.endTime}`;
    // Com horário, o banco exige término estritamente depois do início.
    if (isDateOnly(v.startDate) && isDateOnly(v.endDate) && (v.allDay ? endKey < startKey : endKey <= startKey))
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "O término precisa ser depois do início." });
    if (v.recurrenceUntil && isDateOnly(v.startDate) && compareDates(v.recurrenceUntil, v.startDate) < 0)
      ctx.addIssue({ code: "custom", path: ["recurrenceUntil"], message: "A repetição precisa terminar depois do início." });
  });

type Parsed = z.infer<typeof eventSchema>;

function toInput(d: Parsed, tz: string): repo.EventInput {
  const startsAt = localToInstant(d.startDate, d.allDay ? "00:00" : d.startTime, tz);
  const endsAt = d.allDay ? new Date(Date.parse(localToInstant(d.endDate, "23:59", tz))).toISOString() : localToInstant(d.endDate, d.endTime, tz);
  return {
    title: d.title,
    description: d.description,
    location: d.location,
    startDate: d.startDate,
    endDate: d.endDate,
    startsAt,
    endsAt,
    allDay: d.allDay,
    categoryId: d.categoryId,
    recurrence: d.recurrence,
    recurrenceUntil: d.recurrenceUntil,
    reminders: d.reminders,
  };
}

function revalidateAgenda() {
  revalidatePath("/agenda");
  revalidatePath("/inicio");
}

/** Aviso (não bloqueia) se o novo horário bate com outro compromisso no mesmo período. */
async function conflictNote(db: Parameters<typeof repo.listEventsForRange>[0], userId: string, input: repo.EventInput, tz: string, d: Parsed, selfId?: string) {
  if (input.allDay) return "";
  const events = await repo.listEventsForRange(db, userId, d.startDate, d.endDate, tz);
  const hits = conflictsWith(expandAll(events, d.startDate, d.endDate, tz), input.startsAt, input.endsAt, selfId);
  if (!hits.length) return "";
  const names = [...new Set(hits.map((h) => `“${h.title}”`))].slice(0, 2).join(" e ");
  return ` Atenção: o horário coincide com ${names}.`;
}

export async function createEventAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(eventSchema, formToObject(formData), async ({ db, user, data }) => {
    const tz = await getUserTimezone(db, user.id);
    const input = toInput(data, tz);
    const note = await conflictNote(db, user.id, input, tz, data);
    await repo.createEvent(db, user.id, input, tz);
    revalidateAgenda();
    return `Evento criado.${note}`;
  });
}

export async function updateEventAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(eventSchema.and(z.object({ id: uuid })), formToObject(formData), async ({ db, user, data }) => {
    const tz = await getUserTimezone(db, user.id);
    const input = toInput(data, tz);
    const note = await conflictNote(db, user.id, input, tz, data, data.id);
    await repo.updateEvent(db, user.id, data.id, input, tz);
    revalidateAgenda();
    return `Evento atualizado.${note}`;
  });
}

export async function deleteEventAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteEvent(db, user.id, data.id);
    revalidateAgenda();
    return "Evento excluído.";
  });
}
