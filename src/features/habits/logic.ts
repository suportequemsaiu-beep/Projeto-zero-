import { addDays, compareDates, dateOfInstant, startOfWeek, weekday, type DateOnly } from "@/lib/dates";
import type { Habit } from "./types";

type HabitLike = Pick<Habit, "frequency" | "weekdays" | "timesPerWeek" | "tracking" | "target" | "entries" | "createdAt">;

/** O hábito está previsto para esse dia? (semanal: qualquer dia conta) */
export function isScheduledOn(h: Pick<Habit, "frequency" | "weekdays">, d: DateOnly): boolean {
  if (h.frequency === "custom") return h.weekdays.includes(weekday(d));
  return true;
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

/** Quantos dias feitos na semana (domingo a sábado) que contém `d`. */
export function doneInWeek(h: HabitLike, d: DateOnly): number {
  const start = startOfWeek(d);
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
export function currentStreak(h: HabitLike, today: DateOnly): { count: number; unit: "dias" | "semanas" } {
  const created = dateOfInstant(h.createdAt);
  if (h.frequency === "weekly") {
    const goal = h.timesPerWeek ?? 1;
    let week = startOfWeek(today);
    let count = 0;
    if (doneInWeek(h, week) >= goal) count++;
    week = addDays(week, -7);
    while (compareDates(addDays(week, 6), created) >= 0 && doneInWeek(h, week) >= goal) {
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

/** Texto curto de frequência: "Todos os dias", "3× por semana", "seg, qua, sex". */
export function frequencyText(h: Pick<Habit, "frequency" | "weekdays" | "timesPerWeek">, short: readonly string[]): string {
  if (h.frequency === "daily") return "Todos os dias";
  if (h.frequency === "weekly") return `${h.timesPerWeek ?? 1}× por semana`;
  if (h.weekdays.length === 7) return "Todos os dias";
  return [...h.weekdays].sort((a, b) => a - b).map((w) => short[w]).join(", ");
}

/** Previstos hoje e ainda não feitos (para o Painel). */
export function pendingToday<T extends HabitLike & Pick<Habit, "pausedAt" | "archivedAt">>(habits: T[], today: DateOnly): T[] {
  return habits.filter((h) => {
    if (h.pausedAt || h.archivedAt) return false;
    if (!isScheduledOn(h, today) || isDoneOn(h, today)) return false;
    if (h.frequency === "weekly" && doneInWeek(h, today) >= (h.timesPerWeek ?? 1)) return false;
    return true;
  });
}
