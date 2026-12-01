import type { DateOnly } from "@/lib/dates";

export const GOAL_STATUSES = ["active", "completed", "interrupted"] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];
export const GOAL_STATUS_LABEL: Record<GoalStatus, string> = {
  active: "Em andamento",
  completed: "Concluída",
  interrupted: "Interrompida",
};
export const PROGRESS_MODES = ["steps", "manual"] as const;
export type ProgressMode = (typeof PROGRESS_MODES)[number];

export interface GoalStep {
  id: string;
  title: string;
  done: boolean;
  position: number;
}

export interface Goal {
  id: string;
  title: string;
  description: string | null;
  categoryId: string | null;
  dueDate: DateOnly | null;
  progressMode: ProgressMode;
  manualProgress: number;
  status: GoalStatus;
  archivedAt: string | null;
  createdAt: string;
  steps: GoalStep[];
}

export type GoalView = "ativas" | "concluidas" | "arquivadas";
