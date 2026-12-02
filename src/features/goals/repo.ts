import "server-only";
/**
 * Repositório de metas — schema real:
 *  - public.goals                  (goal_type imutável, status, alvo numérico, deleted_at)
 *  - public.goal_milestones        (etapas: status pending/completed)
 *  - public.goal_progress_entries  (registros de progresso numérico, idempotentes)
 *
 * user_id vem sempre da sessão verificada no servidor; RLS + FKs compostas
 * (goal_id, user_id) garantem o isolamento entre contas.
 */
import { randomUUID } from "node:crypto";
import { DataError, unwrap, type Db } from "@/lib/data/server";
import type { DateOnly } from "@/lib/dates";
import type { Goal, GoalStatus, GoalType, GoalView } from "./types";

const SELECT =
  "id, title, description, category_id, starts_on, due_date, goal_type, status, target_value, unit, completed_at, created_at, goal_milestones(id, title, status, position)";

export async function listGoals(db: Db, userId: string, view: GoalView): Promise<Goal[]> {
  let q = db.from("goals").select(SELECT).eq("user_id", userId).is("deleted_at", null);
  q =
    view === "arquivadas"
      ? q.eq("status", "archived")
      : view === "concluidas"
        ? q.eq("status", "completed")
        : q.in("status", ["not_started", "in_progress", "paused"]);
  const rows = unwrap(await q.order("due_date", { nullsFirst: false }).order("created_at").limit(300), "listar metas");
  const numericIds = rows.filter((r) => r.goal_type === "numeric").map((r) => r.id);
  const totals = new Map<string, number>();
  if (numericIds.length) {
    const entries = unwrap(
      await db
        .from("goal_progress_entries")
        .select("goal_id, direction, amount")
        .eq("user_id", userId)
        .in("goal_id", numericIds)
        .limit(20000),
      "listar progresso das metas",
    );
    for (const e of entries) {
      // Soma em centésimos para não acumular erro de ponto flutuante.
      const cents = Math.round(Number(e.amount) * 100) * (e.direction === "decrease" ? -1 : 1);
      totals.set(e.goal_id, (totals.get(e.goal_id) ?? 0) + cents);
    }
  }
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    categoryId: r.category_id,
    startsOn: r.starts_on,
    dueDate: r.due_date,
    type: r.goal_type as GoalType,
    status: r.status as GoalStatus,
    targetValue: r.target_value === null ? null : Number(r.target_value),
    unit: r.unit,
    currentValue: (totals.get(r.id) ?? 0) / 100,
    completedAt: r.completed_at,
    createdAt: r.created_at,
    steps: [...(r.goal_milestones ?? [])]
      .sort((a, b) => a.position - b.position)
      .map((m) => ({ id: m.id, title: m.title, done: m.status === "completed", position: m.position })),
  }));
}

export interface GoalInput {
  title: string;
  description: string | null;
  categoryId: string | null;
  startsOn: DateOnly;
  dueDate: DateOnly | null;
}

export interface NewGoalInput extends GoalInput {
  type: GoalType;
  targetValue: number | null;
  unit: string | null;
}

export async function createGoal(db: Db, userId: string, input: NewGoalInput, steps: string[]): Promise<string> {
  const numeric = input.type === "numeric";
  const row = unwrap(
    await db
      .from("goals")
      .insert({
        user_id: userId,
        title: input.title,
        description: input.description,
        category_id: input.categoryId,
        starts_on: input.startsOn,
        due_date: input.dueDate,
        goal_type: input.type,
        target_value: numeric ? input.targetValue : null,
        unit: numeric ? input.unit : null,
      })
      .select("id")
      .single(),
    "criar meta",
  );
  if (input.type === "milestones" && steps.length) {
    unwrap(
      await db
        .from("goal_milestones")
        .insert(steps.map((title, position) => ({ goal_id: row.id, user_id: userId, title, position }))),
      "criar etapas",
    );
  }
  return row.id;
}

/** Edita dados gerais. O tipo não muda (o banco bloqueia); o alvo numérico pode mudar. */
export async function updateGoal(
  db: Db,
  userId: string,
  id: string,
  input: GoalInput & { status: GoalStatus; targetValue: number | null; unit: string | null },
): Promise<void> {
  const current = unwrap(
    await db.from("goals").select("goal_type, status, completed_at").eq("id", id).eq("user_id", userId).is("deleted_at", null).single(),
    "ler meta",
  );
  const numeric = current.goal_type === "numeric";
  unwrap(
    await db
      .from("goals")
      .update({
        title: input.title,
        description: input.description,
        category_id: input.categoryId,
        starts_on: input.startsOn,
        due_date: input.dueDate,
        status: input.status,
        completed_at: completedAtFor(input.status, current.status, current.completed_at),
        ...(numeric ? { target_value: input.targetValue, unit: input.unit } : {}),
      })
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id")
      .single(),
    "atualizar meta",
  );
}

function completedAtFor(next: GoalStatus, prev: string, prevCompletedAt: string | null): string | null {
  if (next !== "completed") return null;
  return prev === "completed" ? prevCompletedAt : new Date().toISOString();
}

export async function setGoalStatus(db: Db, userId: string, id: string, status: GoalStatus): Promise<void> {
  const current = unwrap(
    await db.from("goals").select("status, completed_at").eq("id", id).eq("user_id", userId).is("deleted_at", null).single(),
    "ler meta",
  );
  unwrap(
    await db
      .from("goals")
      .update({ status, completed_at: completedAtFor(status, current.status, current.completed_at) })
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .single(),
    "atualizar meta",
  );
}

/** Ao registrar o primeiro avanço, "Não iniciada" passa a "Em andamento". */
async function markStarted(db: Db, userId: string, goalId: string): Promise<void> {
  await db.from("goals").update({ status: "in_progress" }).eq("id", goalId).eq("user_id", userId).eq("status", "not_started");
}

export async function deleteGoal(db: Db, userId: string, id: string): Promise<void> {
  unwrap(
    await db
      .from("goals")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id")
      .single(),
    "excluir meta",
  );
}

/** Registra avanço (amount > 0) ou correção para baixo (amount < 0) numa meta numérica. */
export async function addGoalProgress(db: Db, userId: string, goalId: string, amount: number, note: string | null): Promise<void> {
  const goal = unwrap(
    await db.from("goals").select("goal_type, status").eq("id", goalId).eq("user_id", userId).is("deleted_at", null).maybeSingle(),
    "ler meta",
  );
  if (!goal) throw new DataError("Meta não encontrada.");
  if (goal.goal_type !== "numeric") throw new DataError("Esta meta não é medida por valor.");
  if (goal.status === "archived") throw new DataError("Restaure a meta para registrar progresso.");
  if (amount < 0) {
    const [current] = await currentValues(db, userId, [goalId]);
    if ((current ?? 0) + amount < 0) throw new DataError("O progresso não pode ficar negativo.");
  }
  unwrap(
    await db.from("goal_progress_entries").insert({
      goal_id: goalId,
      user_id: userId,
      direction: amount >= 0 ? "increase" : "decrease",
      amount: Math.abs(amount),
      note,
      client_operation_id: randomUUID(),
    }),
    "registrar progresso",
  );
  await markStarted(db, userId, goalId);
}

async function currentValues(db: Db, userId: string, ids: string[]): Promise<number[]> {
  const entries = unwrap(
    await db.from("goal_progress_entries").select("goal_id, direction, amount").eq("user_id", userId).in("goal_id", ids),
    "ler progresso",
  );
  return ids.map(
    (id) =>
      entries
        .filter((e) => e.goal_id === id)
        .reduce((s, e) => s + Math.round(Number(e.amount) * 100) * (e.direction === "decrease" ? -1 : 1), 0) / 100,
  );
}

export async function addGoalStep(db: Db, userId: string, goalId: string, title: string): Promise<void> {
  const goal = unwrap(
    await db.from("goals").select("goal_type").eq("id", goalId).eq("user_id", userId).is("deleted_at", null).maybeSingle(),
    "ler meta",
  );
  if (!goal) throw new DataError("Meta não encontrada.");
  if (goal.goal_type !== "milestones") throw new DataError("Esta meta não usa etapas.");
  const max = await db
    .from("goal_milestones")
    .select("position")
    .eq("goal_id", goalId)
    .eq("user_id", userId)
    .order("position", { ascending: false })
    .limit(1);
  const position = (max.data?.[0]?.position ?? -1) + 1;
  unwrap(
    await db.from("goal_milestones").insert({ goal_id: goalId, user_id: userId, title, position }).select("id").single(),
    "criar etapa",
  );
}

export async function setGoalStepDone(db: Db, userId: string, id: string, done: boolean): Promise<void> {
  const row = unwrap(
    await db
      .from("goal_milestones")
      .update({ status: done ? "completed" : "pending", completed_at: done ? new Date().toISOString() : null })
      .eq("id", id)
      .eq("user_id", userId)
      .select("goal_id")
      .single(),
    "marcar etapa",
  );
  if (done) await markStarted(db, userId, row.goal_id);
}

export async function deleteGoalStep(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("goal_milestones").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir etapa");
}
