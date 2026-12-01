import "server-only";
/**
 * Repositório de metas. ATENÇÃO: schema PROVISÓRIO local — revisar quando o
 * schema real do Supabase de desenvolvimento estiver acessível.
 */
import { unwrap, type Db } from "@/lib/data/server";
import type { Goal, GoalStatus, GoalView, ProgressMode } from "./types";

interface GoalRow {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  due_date: string | null;
  progress_mode: ProgressMode;
  manual_progress: number;
  status: GoalStatus;
  archived_at: string | null;
  created_at: string;
  goal_steps?: { id: string; title: string; done: boolean; position: number }[];
}

const SELECT =
  "id, title, description, category_id, due_date, progress_mode, manual_progress, status, archived_at, created_at, goal_steps(id, title, done, position)";

function toGoal(r: GoalRow): Goal {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    categoryId: r.category_id,
    dueDate: r.due_date,
    progressMode: r.progress_mode,
    manualProgress: r.manual_progress,
    status: r.status,
    archivedAt: r.archived_at,
    createdAt: r.created_at,
    steps: [...(r.goal_steps ?? [])].sort((a, b) => a.position - b.position),
  };
}

export async function listGoals(db: Db, userId: string, view: GoalView): Promise<Goal[]> {
  let q = db.from("goals").select(SELECT).eq("user_id", userId);
  if (view === "arquivadas") q = q.not("archived_at", "is", null);
  else {
    q = q.is("archived_at", null);
    q = view === "ativas" ? q.eq("status", "active") : q.in("status", ["completed", "interrupted"]);
  }
  const rows = unwrap(await q.order("due_date", { nullsFirst: false }).order("created_at").limit(300), "listar metas") as GoalRow[];
  return rows.map(toGoal);
}

export interface GoalInput {
  title: string;
  description: string | null;
  categoryId: string | null;
  dueDate: string | null;
  progressMode: ProgressMode;
  manualProgress: number;
  status: GoalStatus;
}

const toRow = (i: GoalInput) => ({
  title: i.title,
  description: i.description,
  category_id: i.categoryId,
  due_date: i.dueDate,
  progress_mode: i.progressMode,
  manual_progress: i.manualProgress,
  status: i.status,
});

export async function createGoal(db: Db, input: GoalInput, steps: string[]): Promise<void> {
  const row = unwrap(await db.from("goals").insert(toRow(input)).select("id").single(), "criar meta") as { id: string };
  if (steps.length)
    unwrap(await db.from("goal_steps").insert(steps.map((title, position) => ({ goal_id: row.id, title, position }))), "criar etapas");
}

export async function updateGoal(db: Db, userId: string, id: string, input: GoalInput): Promise<void> {
  unwrap(await db.from("goals").update(toRow(input)).eq("id", id).eq("user_id", userId).select("id").single(), "atualizar meta");
}

export async function patchGoal(db: Db, userId: string, id: string, patch: { status?: GoalStatus; archived?: boolean; manualProgress?: number }) {
  const row: Record<string, unknown> = {};
  if (patch.status) row.status = patch.status;
  if (patch.archived !== undefined) row.archived_at = patch.archived ? new Date().toISOString() : null;
  if (patch.manualProgress !== undefined) row.manual_progress = patch.manualProgress;
  unwrap(await db.from("goals").update(row).eq("id", id).eq("user_id", userId).select("id").single(), "atualizar meta");
}

export async function deleteGoal(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("goals").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir meta");
}

export async function addGoalStep(db: Db, goalId: string, title: string): Promise<void> {
  const max = await db.from("goal_steps").select("position").eq("goal_id", goalId).order("position", { ascending: false }).limit(1);
  const position = ((max.data?.[0] as { position?: number } | undefined)?.position ?? -1) + 1;
  unwrap(await db.from("goal_steps").insert({ goal_id: goalId, title, position }).select("id").single(), "criar etapa");
}

export async function setGoalStepDone(db: Db, userId: string, id: string, done: boolean): Promise<void> {
  unwrap(await db.from("goal_steps").update({ done }).eq("id", id).eq("user_id", userId).select("id").single(), "marcar etapa");
}

export async function deleteGoalStep(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("goal_steps").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir etapa");
}
