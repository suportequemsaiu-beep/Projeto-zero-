import type { DateOnly } from "@/lib/dates";

/**
 * Frequência na linguagem do app. No banco real ela vive em
 * public.habit_schedule_versions.frequency_type:
 * daily → 'daily', weekly → 'weekly_target', custom → 'specific_weekdays',
 * interval → 'interval_days'.
 */
export const HABIT_FREQUENCIES = ["daily", "weekly", "custom", "interval"] as const;
export type HabitFrequency = (typeof HABIT_FREQUENCIES)[number];
export const FREQUENCY_LABEL: Record<HabitFrequency, string> = {
  daily: "Todos os dias",
  weekly: "Algumas vezes por semana",
  custom: "Dias específicos",
  interval: "A cada N dias",
};

export const HABIT_TRACKING = ["check", "quantity"] as const;
export type HabitTracking = (typeof HABIT_TRACKING)[number];

/** Uma versão da programação (o banco guarda o histórico de mudanças). */
export interface HabitSchedule {
  id: string;
  from: DateOnly;
  until: DateOnly | null;
  frequency: HabitFrequency;
  weekdays: number[];
  timesPerWeek: number | null;
  intervalDays: number | null;
  target: number | null;
  unit: string | null;
}

export interface Habit {
  id: string;
  title: string;
  description: string | null;
  categoryId: string | null;
  // Campos da programação ATUAL (última versão):
  frequency: HabitFrequency;
  /** 0 = domingo … 6 = sábado (só para "custom"). */
  weekdays: number[];
  timesPerWeek: number | null;
  intervalDays: number | null;
  tracking: HabitTracking;
  /** Meta diária para "quantity" (ex.: 8 copos). */
  target: number | null;
  unit: string | null;
  /** Primeiro dia da primeira programação — antes disso não há registro possível. */
  startsOn: DateOnly;
  /** Histórico de programações (mais antiga primeiro). */
  schedules: HabitSchedule[];
  pausedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  /** Registros por data (valor). Carregados para um período. */
  entries: Record<DateOnly, number>;
}

export type HabitView = "ativos" | "arquivados";
