import "server-only";
/**
 * Repositório da agenda — schema real:
 *  - public.calendar_events          (com horário: starts_at/ends_at; dia inteiro:
 *                                     start_date/end_date_exclusive; deleted_at)
 *  - public.event_recurrence_rules   (uma regra por evento: frequency, ends_on)
 *  - public.event_reminders          (offset_minutes antes do início)
 *
 * O app trabalha com instantes ISO (CalendarEvent.startsAt/endsAt); a conversão
 * para o formato de dia inteiro do banco fica aqui. user_id vem sempre da
 * sessão verificada no servidor.
 */
import { DataError, unwrap, type Db } from "@/lib/data/server";
import { addDays, compareDates, dateOfInstant, localToInstant, type DateOnly } from "@/lib/dates";
import type { CalendarEvent, Recurrence } from "./types";

const SELECT =
  "id, title, description, location, is_all_day, starts_at, ends_at, start_date, end_date_exclusive, timezone, category_id, " +
  "event_recurrence_rules(frequency, interval_value, starts_on, ends_on, is_active), event_reminders(offset_minutes, is_active)";

interface EventRow {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  is_all_day: boolean;
  starts_at: string | null;
  ends_at: string | null;
  start_date: string | null;
  end_date_exclusive: string | null;
  timezone: string;
  category_id: string | null;
  event_recurrence_rules: { frequency: string; interval_value: number; starts_on: string; ends_on: string | null; is_active: boolean } | null;
  event_reminders: { offset_minutes: number | null; is_active: boolean }[];
}

const KNOWN: Recurrence[] = ["daily", "weekly", "biweekly", "monthly", "yearly"];

function toEvent(r: EventRow): CalendarEvent {
  const rule = r.event_recurrence_rules?.is_active ? r.event_recurrence_rules : null;
  const recurrence: Recurrence = rule && KNOWN.includes(rule.frequency as Recurrence) ? (rule.frequency as Recurrence) : "none";
  const startsAt = r.is_all_day ? localToInstant(r.start_date!, "00:00", r.timezone) : new Date(r.starts_at!).toISOString();
  const endsAt = r.is_all_day
    ? localToInstant(addDays(r.end_date_exclusive!, -1), "23:59", r.timezone)
    : new Date(r.ends_at!).toISOString();
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    location: r.location,
    startsAt,
    endsAt,
    allDay: r.is_all_day,
    categoryId: r.category_id,
    recurrence,
    recurrenceUntil: recurrence === "none" ? null : (rule?.ends_on ?? null),
    reminders: r.event_reminders
      .filter((x) => x.is_active && x.offset_minutes !== null)
      .map((x) => x.offset_minutes as number)
      .sort((a, b) => a - b),
  };
}

/** Eventos que podem ter ocorrências em [from, to] (datas locais). */
export async function listEventsForRange(db: Db, userId: string, from: DateOnly, to: DateOnly, tz: string): Promise<CalendarEvent[]> {
  const toI = localToInstant(addDays(to, 1), "00:00", tz);
  const rows = unwrap(
    await db
      .from("calendar_events")
      .select(SELECT)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .or(`starts_at.lt."${toI}",start_date.lte.${to}`)
      .order("starts_at", { nullsFirst: true })
      .limit(2000),
    "listar eventos",
  ) as unknown as EventRow[];
  return rows.map(toEvent).filter((e) => {
    // Sem repetição: precisa terminar no período ou depois.
    if (e.recurrence === "none") return compareDates(dateOfInstant(e.endsAt, tz), from) >= 0;
    // Com repetição: a regra não pode ter terminado antes do período.
    return !e.recurrenceUntil || compareDates(e.recurrenceUntil, from) >= 0;
  });
}

export async function getEvent(db: Db, userId: string, id: string): Promise<CalendarEvent | null> {
  const r = await db.from("calendar_events").select(SELECT).eq("id", id).eq("user_id", userId).is("deleted_at", null).maybeSingle();
  return r.data ? toEvent(r.data as unknown as EventRow) : null;
}

export interface EventInput {
  title: string;
  description: string | null;
  location: string | null;
  /** Para dia inteiro: datas locais de início e fim (inclusive). */
  startDate: DateOnly;
  endDate: DateOnly;
  /** Para eventos com horário: instantes ISO. */
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  categoryId: string | null;
  recurrence: Recurrence;
  recurrenceUntil: DateOnly | null;
  reminders: number[];
}

function toRow(i: EventInput, timezone: string) {
  return {
    title: i.title,
    description: i.description,
    location: i.location,
    is_all_day: i.allDay,
    starts_at: i.allDay ? null : i.startsAt,
    ends_at: i.allDay ? null : i.endsAt,
    start_date: i.allDay ? i.startDate : null,
    end_date_exclusive: i.allDay ? addDays(i.endDate, 1) : null,
    timezone,
    category_id: i.categoryId,
  };
}

async function saveRule(db: Db, userId: string, eventId: string, i: EventInput): Promise<void> {
  if (i.recurrence === "none") {
    unwrap(await db.from("event_recurrence_rules").delete().eq("event_id", eventId).eq("user_id", userId), "remover repetição");
    return;
  }
  unwrap(
    await db.from("event_recurrence_rules").upsert(
      {
        event_id: eventId,
        user_id: userId,
        frequency: i.recurrence,
        interval_value: 1,
        weekdays: null,
        starts_on: i.startDate,
        ends_on: i.recurrenceUntil,
        max_occurrences: null,
        is_active: true,
      },
      { onConflict: "event_id" },
    ),
    "salvar repetição",
  );
}

async function replaceReminders(db: Db, userId: string, eventId: string, minutes: number[]) {
  unwrap(await db.from("event_reminders").delete().eq("event_id", eventId).eq("user_id", userId), "atualizar lembretes");
  if (minutes.length)
    unwrap(
      await db.from("event_reminders").insert(minutes.map((m) => ({ event_id: eventId, user_id: userId, offset_minutes: m }))),
      "salvar lembretes",
    );
}

export async function createEvent(db: Db, userId: string, input: EventInput, timezone: string): Promise<string> {
  const r = unwrap(
    await db
      .from("calendar_events")
      .insert({ ...toRow(input, timezone), user_id: userId })
      .select("id")
      .single(),
    "criar evento",
  );
  try {
    await saveRule(db, userId, r.id, input);
    await replaceReminders(db, userId, r.id, input.reminders);
  } catch (e) {
    // Sem a repetição/lembretes o evento ficaria diferente do pedido: desfaz.
    await db.from("calendar_events").delete().eq("id", r.id).eq("user_id", userId);
    throw e;
  }
  return r.id;
}

export async function updateEvent(db: Db, userId: string, id: string, input: EventInput, timezone: string): Promise<void> {
  unwrap(
    await db
      .from("calendar_events")
      .update(toRow(input, timezone))
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id")
      .single(),
    "atualizar evento",
  );
  await saveRule(db, userId, id, input);
  await replaceReminders(db, userId, id, input.reminders);
}

/** Exclusão: some da agenda (deleted_at); lembretes deixam de valer. */
export async function deleteEvent(db: Db, userId: string, id: string): Promise<void> {
  const res = unwrap(
    await db
      .from("calendar_events")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id"),
    "excluir evento",
  );
  if (!res.length) throw new DataError("Evento não encontrado.");
  await db.from("event_reminders").update({ is_active: false }).eq("event_id", id).eq("user_id", userId);
}
