import { addDays, compareDates, dateOfInstant, diffDays, startOfWeek, weekday, type DateOnly, type WeekStart } from "@/lib/dates";
import type { Habit, HabitSchedule } from "./types";

type ScheduleFields = Pick<Habit, "frequency" | "weekdays" | "timesPerWeek"> & Partial<Pick<Habit, "intervalDays">>;
type HabitLike = ScheduleFields &
  Pick<Habit, "tracking" | "target" | "entries" | "createdAt"> &
  Partial<Pick<Habit, "schedules" | "startsOn">>;

/** Programação vigente num dia (o banco versiona as mudanças de frequência). */
export function scheduleOn(h: ScheduleFields & Partial<Pick<Habit, "schedules">>, d: DateOnly): ScheduleFields & { from?: DateOnly } {
  const list: HabitSchedule[] = h.schedules ?? [];
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    if (compareDates(s.from, d) <= 0 && (!s.until || compareDates(d, s.until) <= 0)) return s;
  }
  return h;
}

/** O hábito está previsto para esse dia? (semanal: qualquer dia conta) */
export function isScheduledOn(h: ScheduleFields & Partial<Pick<Habit, "schedules">>, d: DateOnly): boolean {
  const s = scheduleOn(h, d);
  if (s.frequency === "custom") return s.weekdays.includes(weekday(d));
  if (s.frequency === "interval") {
    const every = s.intervalDays ?? 1;
    const anchor = s.from ?? d;
    return ((diffDays(d, anchor) % every) + every) % every === 0;
  }
  return true;
}

function firstDay(h: HabitLike): DateOnly {
  return h.startsOn ?? dateOfInstant(h.createdAt);
}

/** Um valor registrado conta como "feito"? */
export function isValueDone(h: Pick<Habit, "tracking" | "target">, value: number | undefined): boolean {
  if (!value || value <= 0) return false;
  if (h.tracking === "quantity") return value >= (h.target ?? 1);
  return true;
}

export function isDoneOn(h: HabitLike, d: DateOnly): boolean {
  return isValueDone(h, h.entries[d]);
}

/** Quantos dias feitos na semana que contém `d` (semana começando em `weekStartsOn`). */
export function doneInWeek(h: HabitLike, d: DateOnly, weekStartsOn: WeekStart): number {
  const start = startOfWeek(d, weekStartsOn);
  let n = 0;
  for (let i = 0; i < 7; i++) if (isDoneOn(h, addDays(start, i))) n++;
  return n;
}

/**
 * Sequência atual.
 * - Diário / dias específicos: dias previstos consecutivos feitos, contando
 *   para trás a partir de hoje (se hoje ainda não foi feito, começa de ontem —
 *   o dia ainda não acabou).
 * - Semanal: semanas consecutivas que atingiram a meta (a semana atual entra se
 *   já atingiu).
 * Não conta antes da criação do hábito. Unidade devolvida em `unit`.
 */
export function currentStreak(h: HabitLike, today: DateOnly, weekStartsOn: WeekStart): { count: number; unit: "dias" | "semanas" } {
  const created = firstDay(h);
  if (h.frequency === "weekly") {
    const goal = h.timesPerWeek ?? 1;
    let week = startOfWeek(today, weekStartsOn);
    let count = 0;
    if (doneInWeek(h, week, weekStartsOn) >= goal) count++;
    week = addDays(week, -7);
    while (compareDates(addDays(week, 6), created) >= 0 && doneInWeek(h, week, weekStartsOn) >= goal) {
      count++;
      week = addDays(week, -7);
    }
    return { count, unit: "semanas" };
  }
  let day = isDoneOn(h, today) ? today : addDays(today, -1);
  let count = 0;
  for (let guard = 0; guard < 366 && compareDates(day, created) >= 0; guard++, day = addDays(day, -1)) {
    if (!isScheduledOn(h, day)) continue;
    if (!isDoneOn(h, day)) break;
    count++;
  }
  return { count, unit: "dias" };
}

/**
 * Texto curto de frequência: "Todos os dias", "3× por semana", "seg, qua, sex".
 * Dias específicos saem na ordem da semana do usuário.
 */
export function frequencyText(h: ScheduleFields, short: readonly string[], weekStartsOn: WeekStart = 1): string {
  if (h.frequency === "daily") return "Todos os dias";
  if (h.frequency === "interval") return h.intervalDays === 1 ? "Todos os dias" : `A cada ${h.intervalDays ?? 1} dias`;
  if (h.frequency === "weekly") return `${h.timesPerWeek ?? 1}× por semana`;
  if (h.weekdays.length === 7) return "Todos os dias";
  const pos = (w: number) => (w - weekStartsOn + 7) % 7;
  return [...h.weekdays].sort((a, b) => pos(a) - pos(b)).map((w) => short[w]).join(", ");
}

/** Previstos hoje e ainda não feitos (para o Painel). */
export function pendingToday<T extends HabitLike & Pick<Habit, "pausedAt" | "archivedAt">>(habits: T[], today: DateOnly, weekStartsOn: WeekStart): T[] {
  return habits.filter((h) => {
    if (h.pausedAt || h.archivedAt) return false;
    if (!isScheduledOn(h, today) || isDoneOn(h, today)) return false;
    if (h.frequency === "weekly" && doneInWeek(h, today, weekStartsOn) >= (h.timesPerWeek ?? 1)) return false;
    return true;
  });
}
