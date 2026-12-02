import {
  addDays,
  compareDates,
  dateOfInstant,
  diffDays,
  isDateOnly,
  localToInstant,
  timeOfInstant,
  type DateOnly,
} from "@/lib/dates";
import type { CalendarEvent, Occurrence } from "./types";

const MAX_OCCURRENCES = 1000;

/**
 * Candidatos de data para a recorrência. Mensal/anual seguem a RFC 5545:
 * datas inexistentes (31/abr, 29/fev em ano comum) são puladas, não ajustadas.
 */
function* candidateDates(ev: CalendarEvent, startDate: DateOnly, from: DateOnly, spanDays: number): Generator<DateOnly> {
  const earliest = addDays(from, -spanDays);
  if (ev.recurrence === "none") {
    yield startDate;
    return;
  }
  if (ev.recurrence === "daily" || ev.recurrence === "weekly" || ev.recurrence === "biweekly") {
    const step = ev.recurrence === "daily" ? 1 : ev.recurrence === "weekly" ? 7 : 14;
    let d = startDate;
    const gap = diffDays(earliest, startDate);
    if (gap > 0) d = addDays(startDate, Math.floor(gap / step) * step);
    for (;;) {
      yield d;
      d = addDays(d, step);
    }
  }
  const [y, m, day] = startDate.split("-").map(Number);
  if (ev.recurrence === "monthly") {
    const [ey, em] = earliest.split("-").map(Number);
    let i = Math.max(0, (ey - y) * 12 + (em - m) - 1);
    for (;;) {
      const total = m - 1 + i;
      const cand = `${String(y + Math.floor(total / 12)).padStart(4, "0")}-${String((total % 12) + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (isDateOnly(cand)) yield cand;
      i++;
    }
  }
  // anual
  let year = Math.max(y, Number(earliest.slice(0, 4)) - 1);
  for (;;) {
    const cand = `${String(year).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (isDateOnly(cand)) yield cand;
    year++;
  }
}

/** Expande um evento nas ocorrências que tocam o intervalo [from, to] (datas locais, inclusive). */
export function expandEvent(ev: CalendarEvent, from: DateOnly, to: DateOnly, tz: string): Occurrence[] {
  const startDate = dateOfInstant(ev.startsAt, tz);
  const startTime = ev.allDay ? "00:00" : timeOfInstant(ev.startsAt, tz);
  const durationMs = Math.max(0, Date.parse(ev.endsAt) - Date.parse(ev.startsAt));
  const spanDays = Math.max(0, diffDays(dateOfInstant(ev.endsAt, tz), startDate));
  const out: Occurrence[] = [];
  let guard = 0;
  for (const d of candidateDates(ev, startDate, from, spanDays)) {
    if (compareDates(d, to) > 0) break;
    if (ev.recurrenceUntil && compareDates(d, ev.recurrenceUntil) > 0) break;
    if (++guard > MAX_OCCURRENCES * 4) break;
    if (compareDates(d, startDate) < 0) continue;
    const start = d === startDate ? ev.startsAt : localToInstant(d, startTime, tz);
    const end = new Date(Date.parse(start) + durationMs).toISOString();
    const endDate = dateOfInstant(end, tz);
    if (compareDates(endDate, from) < 0) continue;
    out.push({
      key: `${ev.id}:${d}`,
      eventId: ev.id,
      title: ev.title,
      start,
      end,
      startDate: d,
      endDate,
      startTime: ev.allDay ? "" : timeOfInstant(start, tz),
      endTime: ev.allDay ? "" : timeOfInstant(end, tz),
      allDay: ev.allDay,
      categoryId: ev.categoryId,
      recurring: ev.recurrence !== "none",
    });
    if (out.length >= MAX_OCCURRENCES) break;
  }
  return out;
}

export function expandAll(events: CalendarEvent[], from: DateOnly, to: DateOnly, tz: string): Occurrence[] {
  return events.flatMap((e) => expandEvent(e, from, to, tz)).sort(compareOccurrences);
}

export function compareOccurrences(a: Occurrence, b: Occurrence): number {
  if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
  return a.start < b.start ? -1 : a.start > b.start ? 1 : a.title.localeCompare(b.title, "pt-BR");
}

/** Ocorrências que aparecem no dia (inclui as que atravessam vários dias). */
export function occurrencesOn(list: Occurrence[], day: DateOnly): Occurrence[] {
  return list.filter((o) => compareDates(o.startDate, day) <= 0 && compareDates(o.endDate, day) >= 0);
}

/** Chaves das ocorrências com horário que se sobrepõem a outra (dia inteiro não conta). */
export function overlappingKeys(list: Occurrence[]): Set<string> {
  const timed = list.filter((o) => !o.allDay).sort((a, b) => (a.start < b.start ? -1 : 1));
  const keys = new Set<string>();
  for (let i = 0; i < timed.length; i++) {
    for (let j = i + 1; j < timed.length && timed[j].start < timed[i].end; j++) {
      keys.add(timed[i].key);
      keys.add(timed[j].key);
    }
  }
  return keys;
}

/** Conflitos de um intervalo novo com ocorrências existentes (ignora o próprio evento). */
export function conflictsWith(list: Occurrence[], start: string, end: string, ignoreEventId?: string): Occurrence[] {
  return list.filter((o) => !o.allDay && o.eventId !== ignoreEventId && o.start < end && start < o.end);
}
