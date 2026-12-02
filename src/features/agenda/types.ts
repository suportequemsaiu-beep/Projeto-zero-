import type { DateOnly } from "@/lib/dates";

/** "none" = sem linha em event_recurrence_rules; os demais = frequency da regra. */
export const RECURRENCES = ["none", "daily", "weekly", "biweekly", "monthly", "yearly"] as const;
export type Recurrence = (typeof RECURRENCES)[number];
export const RECURRENCE_LABEL: Record<Recurrence, string> = {
  none: "Não se repete",
  daily: "Todos os dias",
  weekly: "Toda semana",
  biweekly: "A cada 2 semanas",
  monthly: "Todo mês",
  yearly: "Todo ano",
};

/** Opções de lembrete (minutos antes). Entrega de notificações: pendente (ver docs/PENDENCIAS.md). */
export const REMINDER_OPTIONS: { minutes: number; label: string }[] = [
  { minutes: 0, label: "Na hora" },
  { minutes: 10, label: "10 min antes" },
  { minutes: 30, label: "30 min antes" },
  { minutes: 60, label: "1 hora antes" },
  { minutes: 1440, label: "1 dia antes" },
];

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startsAt: string; // ISO
  endsAt: string; // ISO
  allDay: boolean;
  categoryId: string | null;
  recurrence: Recurrence;
  recurrenceUntil: DateOnly | null;
  reminders: number[];
}

/** Uma ocorrência concreta de um evento (já expandida a recorrência). */
export interface Occurrence {
  key: string;
  eventId: string;
  title: string;
  start: string; // ISO
  end: string; // ISO
  startDate: DateOnly;
  endDate: DateOnly;
  startTime: string; // HH:MM (fuso do usuário)
  endTime: string;
  allDay: boolean;
  categoryId: string | null;
  recurring: boolean;
}

export type AgendaView = "mes" | "semana" | "dia";
