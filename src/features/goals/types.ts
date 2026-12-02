import type { DateOnly } from "@/lib/dates";

/** public.goals.goal_type — definido na criação; o banco impede alterar depois. */
export const GOAL_TYPES = ["milestones", "numeric", "completion"] as const;
export type GoalType = (typeof GOAL_TYPES)[number];
export const GOAL_TYPE_LABEL: Record<GoalType, string> = {
  milestones: "Por etapas",
  numeric: "Por valor (ex.: 12 livros)",
  completion: "Só concluir",
};

/** public.goals.status (CHECK do banco real). */
export const GOAL_STATUSES = ["not_started", "in_progress", "paused", "completed", "archived"] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];
/** Estados escolhíveis no formulário (arquivar é uma ação à parte). */
export const EDITABLE_GOAL_STATUSES = ["not_started", "in_progress", "paused", "completed"] as const;
export const GOAL_STATUS_LABEL: Record<GoalStatus, string> = {
  not_started: "Não iniciada",
  in_progress: "Em andamento",
  paused: "Pausada",
  completed: "Concluída",
  archived: "Arquivada",
};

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
  startsOn: DateOnly;
  dueDate: DateOnly | null;
  type: GoalType;
  status: GoalStatus;
  /** Só para metas numéricas. */
  targetValue: number | null;
  unit: string | null;
  /** Soma dos registros de progresso (aumentos − reduções). */
  currentValue: number;
  completedAt: string | null;
  createdAt: string;
  steps: GoalStep[];
}

export type GoalView = "ativas" | "concluidas" | "arquivadas";
