import "server-only";
/**
 * Repositório de tarefas — ÚNICA parte do módulo que conhece as tabelas.
 * Schema real: public.tasks / public.task_subtasks (ver
 * docs/source/REAL_DATABASE_SCHEMA_SNAPSHOT_2026-12-01.json).
 *
 * Segurança: a RLS do banco exige auth.uid() = user_id em toda operação. O
 * user_id enviado vem SEMPRE da sessão verificada no servidor (nunca do
 * formulário) e as consultas filtram por ele além da RLS.
 */
import { unwrap, type Db } from "@/lib/data/server";
import { searchPattern } from "@/lib/data/search";
import type { DateOnly } from "@/lib/dates";
import type { Task, TaskFilters, TaskPriority, TaskStatus } from "./types";

const SELECT =
  "id, title, description, start_date, due_date, priority, status, category_id, completed_at, created_at, deleted_at, task_subtasks(id, title, is_completed, position)";

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  due_date: string | null;
  priority: string;
  status: string;
  category_id: string | null;
  completed_at: string | null;
  created_at: string;
  deleted_at: string | null;
  task_subtasks?: { id: string; title: string; is_completed: boolean; position: number }[];
}

function toTask(r: TaskRow): Task {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    startDate: r.start_date,
    dueDate: r.due_date,
    priority: r.priority as TaskPriority,
    status: r.status as TaskStatus,
    categoryId: r.category_id,
    completedAt: r.completed_at,
    createdAt: r.created_at,
    deletedAt: r.deleted_at,
    subtasks: [...(r.task_subtasks ?? [])]
      .sort((a, b) => a.position - b.position || a.title.localeCompare(b.title))
      .map((s) => ({ id: s.id, title: s.title, done: s.is_completed, position: s.position })),
  };
}

export async function listTasks(db: Db, userId: string, f: TaskFilters): Promise<Task[]> {
  let query = db.from("tasks").select(SELECT).eq("user_id", userId);
  if (f.view === "lixeira") query = query.not("deleted_at", "is", null);
  else {
    query = query.is("deleted_at", null);
    query = f.view === "abertas" ? query.in("status", ["todo", "in_progress"]) : query.eq("status", "completed");
  }
  if (f.priority) query = query.eq("priority", f.priority);
  if (f.categoryId) query = query.eq("category_id", f.categoryId);
  if (f.q) {
    const p = searchPattern(f.q);
    if (p) query = query.or(`title.ilike.${p},description.ilike.${p}`);
  }
  query =
    f.view === "abertas"
      ? query.order("due_date", { nullsFirst: false })
      : query.order(f.view === "lixeira" ? "deleted_at" : "updated_at", { ascending: false });
  const rows = unwrap(await query.limit(500), "listar tarefas") as TaskRow[];
  return rows.map(toTask);
}

export async function listTasksDueBetween(db: Db, userId: string, from: DateOnly, to: DateOnly): Promise<Task[]> {
  const rows = unwrap(
    await db
      .from("tasks")
      .select(SELECT)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .gte("due_date", from)
      .lte("due_date", to)
      .limit(1000),
    "listar tarefas por período",
  ) as TaskRow[];
  return rows.map(toTask);
}

export async function listOpenTasksUntil(db: Db, userId: string, until: DateOnly): Promise<Task[]> {
  const rows = unwrap(
    await db
      .from("tasks")
      .select(SELECT)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .in("status", ["todo", "in_progress"])
      .lte("due_date", until)
      .limit(200),
    "listar tarefas do painel",
  ) as TaskRow[];
  return rows.map(toTask);
}

export async function countTasks(db: Db, userId: string): Promise<{ open: number; done: number }> {
  const base = () => db.from("tasks").select("id", { count: "exact", head: true }).eq("user_id", userId).is("deleted_at", null);
  const [open, done] = await Promise.all([base().in("status", ["todo", "in_progress"]), base().eq("status", "completed")]);
  return { open: open.count ?? 0, done: done.count ?? 0 };
}

export interface TaskInput {
  title: string;
  description: string | null;
  startDate: DateOnly | null;
  dueDate: DateOnly | null;
  priority: TaskPriority;
  status: TaskStatus;
  categoryId: string | null;
}

function toRow(i: TaskInput) {
  return {
    title: i.title,
    description: i.description,
    start_date: i.startDate,
    due_date: i.dueDate,
    priority: i.priority,
    status: i.status,
    category_id: i.categoryId,
  };
}

export async function createTask(db: Db, userId: string, input: TaskInput, subtasks: string[]): Promise<string> {
  const row = unwrap(
    await db
      .from("tasks")
      .insert({
        ...toRow(input),
        user_id: userId,
        completed_at: input.status === "completed" ? new Date().toISOString() : null,
      })
      .select("id")
      .single(),
    "criar tarefa",
  );
  if (subtasks.length) {
    unwrap(
      await db
        .from("task_subtasks")
        .insert(subtasks.map((title, position) => ({ task_id: row.id, user_id: userId, title, position }))),
      "criar subtarefas",
    );
  }
  return row.id;
}

export async function updateTask(db: Db, userId: string, id: string, input: TaskInput): Promise<void> {
  const current = unwrap(
    await db.from("tasks").select("status, completed_at").eq("id", id).eq("user_id", userId).is("deleted_at", null).single(),
    "ler tarefa",
  );
  const completedAt =
    input.status === "completed"
      ? current.status === "completed"
        ? current.completed_at
        : new Date().toISOString()
      : null;
  unwrap(
    await db
      .from("tasks")
      .update({ ...toRow(input), completed_at: completedAt })
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id")
      .single(),
    "atualizar tarefa",
  );
}

export async function setTaskStatus(db: Db, userId: string, id: string, status: TaskStatus): Promise<void> {
  unwrap(
    await db
      .from("tasks")
      .update({ status, completed_at: status === "completed" ? new Date().toISOString() : null })
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id")
      .single(),
    "mudar estado da tarefa",
  );
}

/** Lixeira: exclusão reversível (deleted_at). */
export async function setTaskTrashed(db: Db, userId: string, id: string, trashed: boolean): Promise<void> {
  let q = db
    .from("tasks")
    .update({ deleted_at: trashed ? new Date().toISOString() : null })
    .eq("id", id)
    .eq("user_id", userId);
  q = trashed ? q.is("deleted_at", null) : q.not("deleted_at", "is", null);
  unwrap(await q.select("id").single(), trashed ? "mover tarefa para a lixeira" : "restaurar tarefa");
}

/** Exclusão definitiva — só a partir da lixeira. */
export async function purgeTask(db: Db, userId: string, id: string): Promise<void> {
  unwrap(
    await db.from("tasks").delete().eq("id", id).eq("user_id", userId).not("deleted_at", "is", null).select("id").single(),
    "excluir tarefa",
  );
}

export async function addSubtask(db: Db, userId: string, taskId: string, title: string): Promise<void> {
  // Confirma que a tarefa é do usuário antes de anexar (a FK composta
  // (task_id, user_id) também impede anexar à tarefa de outra conta).
  unwrap(await db.from("tasks").select("id").eq("id", taskId).eq("user_id", userId).single(), "ler tarefa");
  const max = await db
    .from("task_subtasks")
    .select("position")
    .eq("task_id", taskId)
    .eq("user_id", userId)
    .order("position", { ascending: false })
    .limit(1);
  const position = (max.data?.[0]?.position ?? -1) + 1;
  unwrap(
    await db.from("task_subtasks").insert({ task_id: taskId, user_id: userId, title, position }).select("id").single(),
    "criar subtarefa",
  );
}

export async function setSubtaskDone(db: Db, userId: string, id: string, done: boolean): Promise<void> {
  unwrap(
    await db
      .from("task_subtasks")
      .update({ is_completed: done, completed_at: done ? new Date().toISOString() : null })
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .single(),
    "marcar subtarefa",
  );
}

export async function deleteSubtask(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("task_subtasks").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir subtarefa");
}
