import type { DateOnly } from "@/lib/dates";

// Valores exatamente iguais às restrições CHECK de public.tasks no banco real.
export const TASK_PRIORITIES = ["high", "normal", "low"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export const TASK_STATUSES = ["todo", "in_progress", "completed"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  high: "Alta",
  normal: "Normal",
  low: "Baixa",
};
export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "A fazer",
  in_progress: "Em andamento",
  completed: "Concluída",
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
  startDate: DateOnly | null;
  dueDate: DateOnly | null;
  priority: TaskPriority;
  status: TaskStatus;
  categoryId: string | null;
  completedAt: string | null;
  createdAt: string;
  /** Na lixeira (exclusão reversível — tasks.deleted_at). */
  deletedAt: string | null;
  subtasks: Subtask[];
}

export type TaskView = "abertas" | "concluidas" | "lixeira";

export interface TaskFilters {
  view: TaskView;
  q?: string;
  priority?: TaskPriority;
  categoryId?: string;
}
