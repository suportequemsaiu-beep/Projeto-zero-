import "server-only";
/**
 * Repositório da agenda. ATENÇÃO: schema PROVISÓRIO local — revisar com o
 * schema real (que tem tabelas de lembretes/notificações próprias).
 */
import { unwrap, type Db } from "@/lib/data/server";
import { addDays, localToInstant, type DateOnly } from "@/lib/dates";
import type { CalendarEvent, Recurrence } from "./types";

interface EventRow {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  starts_at: string;
  ends_at: string;
  all_day: boolean;
  category_id: string | null;
  recurrence: Recurrence;
  recurrence_until: string | null;
  event_reminders?: { minutes_before: number }[];
}

const SELECT = "id, title, description, location, starts_at, ends_at, all_day, category_id, recurrence, recurrence_until, event_reminders(minutes_before)";

const toEvent = (r: EventRow): CalendarEvent => ({
  id: r.id,
  title: r.title,
  description: r.description,
  location: r.location,
  startsAt: new Date(r.starts_at).toISOString(),
  endsAt: new Date(r.ends_at).toISOString(),
  allDay: r.all_day,
  categoryId: r.category_id,
  recurrence: r.recurrence,
  recurrenceUntil: r.recurrence_until,
  reminders: (r.event_reminders ?? []).map((x) => x.minutes_before).sort((a, b) => a - b),
});

/** Eventos que podem ter ocorrências em [from, to] (datas locais). */
export async function listEventsForRange(db: Db, userId: string, from: DateOnly, to: DateOnly, tz: string): Promise<CalendarEvent[]> {
  const fromI = localToInstant(from, "00:00", tz);
  const toI = localToInstant(addDays(to, 1), "00:00", tz);
  const rows = unwrap(
    await db
      .from("events")
      .select(SELECT)
      .eq("user_id", userId)
      .lt("starts_at", toI)
      .or(`and(recurrence.eq.none,ends_at.gte."${fromI}"),and(recurrence.neq.none,or(recurrence_until.is.null,recurrence_until.gte.${from}))`)
      .order("starts_at")
      .limit(2000),
    "listar eventos",
  ) as EventRow[];
  return rows.map(toEvent);
}

export async function getEvent(db: Db, userId: string, id: string): Promise<CalendarEvent | null> {
  const r = await db.from("events").select(SELECT).eq("id", id).eq("user_id", userId).maybeSingle();
  return r.data ? toEvent(r.data as EventRow) : null;
}

export interface EventInput {
  title: string;
  description: string | null;
  location: string | null;
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  categoryId: string | null;
  recurrence: Recurrence;
  recurrenceUntil: DateOnly | null;
  reminders: number[];
}

const toRow = (i: EventInput) => ({
  title: i.title,
  description: i.description,
  location: i.location,
  starts_at: i.startsAt,
  ends_at: i.endsAt,
  all_day: i.allDay,
  category_id: i.categoryId,
  recurrence: i.recurrence,
  recurrence_until: i.recurrence === "none" ? null : i.recurrenceUntil,
});

async function replaceReminders(db: Db, userId: string, eventId: string, minutes: number[]) {
  unwrap(await db.from("event_reminders").delete().eq("event_id", eventId).eq("user_id", userId), "atualizar lembretes");
  if (minutes.length)
    unwrap(await db.from("event_reminders").insert(minutes.map((m) => ({ event_id: eventId, minutes_before: m }))), "salvar lembretes");
}

export async function createEvent(db: Db, userId: string, input: EventInput): Promise<string> {
  const r = unwrap(await db.from("events").insert(toRow(input)).select("id").single(), "criar evento") as { id: string };
  await replaceReminders(db, userId, r.id, input.reminders);
  return r.id;
}

export async function updateEvent(db: Db, userId: string, id: string, input: EventInput): Promise<void> {
  unwrap(await db.from("events").update(toRow(input)).eq("id", id).eq("user_id", userId).select("id").single(), "atualizar evento");
  await replaceReminders(db, userId, id, input.reminders);
}

export async function deleteEvent(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("events").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir evento");
}
