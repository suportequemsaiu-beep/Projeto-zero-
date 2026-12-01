import type { DateOnly } from "@/lib/dates";

export const HABIT_FREQUENCIES = ["daily", "weekly", "custom"] as const;
export type HabitFrequency = (typeof HABIT_FREQUENCIES)[number];
export const FREQUENCY_LABEL: Record<HabitFrequency, string> = {
  daily: "Todos os dias",
  weekly: "Algumas vezes por semana",
  custom: "Dias específicos",
};

export const HABIT_TRACKING = ["check", "quantity"] as const;
export type HabitTracking = (typeof HABIT_TRACKING)[number];

export interface Habit {
  id: string;
  title: string;
  description: string | null;
  categoryId: string | null;
  frequency: HabitFrequency;
  /** 0 = domingo … 6 = sábado (só para "custom"). */
  weekdays: number[];
  timesPerWeek: number | null;
  tracking: HabitTracking;
  /** Meta diária para "quantity" (ex.: 8 copos). */
  target: number | null;
  unit: string | null;
  pausedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  /** Registros por data (valor). Carregados para um período. */
  entries: Record<DateOnly, number>;
}

export type HabitView = "ativos" | "arquivados";
