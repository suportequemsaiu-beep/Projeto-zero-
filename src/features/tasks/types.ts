import type { DateOnly } from "@/lib/dates";

export const TASK_PRIORITIES = ["urgent", "high", "normal", "low"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export const TASK_STATUSES = ["pending", "in_progress", "done", "archived"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  urgent: "Urgente",
  high: "Alta",
  normal: "Normal",
  low: "Baixa",
};
export const STATUS_LABEL: Record<TaskStatus, string> = {
  pending: "Pendente",
  in_progress: "Em andamento",
  done: "Concluída",
  archived: "Arquivada",
};

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
  position: number;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: DateOnly | null;
  dueTime: string | null; // "HH:MM"
  priority: TaskPriority;
  status: TaskStatus;
  categoryId: string | null;
  completedAt: string | null;
  createdAt: string;
  subtasks: Subtask[];
}

export type TaskView = "abertas" | "concluidas" | "arquivadas";

export interface TaskFilters {
  view: TaskView;
  q?: string;
  priority?: TaskPriority;
  categoryId?: string;
}
