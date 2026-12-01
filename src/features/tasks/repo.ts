import "server-only";
/**
 * Repositório de tarefas — ÚNICA parte do módulo que conhece as tabelas.
 * ATENÇÃO: escrito contra o schema PROVISÓRIO local (ver
 * scripts/local-supabase/provisional/README.md). Revisar quando o schema real
 * estiver disponível.
 */
import { unwrap, type Db } from "@/lib/data/server";
import { searchPattern } from "@/lib/data/search";
import type { DateOnly } from "@/lib/dates";
import type { Task, TaskFilters, TaskPriority, TaskStatus } from "./types";

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  due_time: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  category_id: string | null;
  completed_at: string | null;
  created_at: string;
  task_subtasks?: { id: string; title: string; done: boolean; position: number }[];
}

const SELECT =
  "id, title, description, due_date, due_time, priority, status, category_id, completed_at, created_at, task_subtasks(id, title, done, position)";

function toTask(r: TaskRow): Task {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    dueDate: r.due_date,
    dueTime: r.due_time ? r.due_time.slice(0, 5) : null,
    priority: r.priority,
    status: r.status,
    categoryId: r.category_id,
    completedAt: r.completed_at,
    createdAt: r.created_at,
    subtasks: [...(r.task_subtasks ?? [])].sort((a, b) => a.position - b.position || a.title.localeCompare(b.title)),
  };
}


export async function listTasks(db: Db, userId: string, f: TaskFilters): Promise<Task[]> {
  let query = db.from("tasks").select(SELECT).eq("user_id", userId);
  if (f.view === "abertas") query = query.in("status", ["pending", "in_progress"]);
  else if (f.view === "concluidas") query = query.eq("status", "done");
  else query = query.eq("status", "archived");
  if (f.priority) query = query.eq("priority", f.priority);
  if (f.categoryId) query = query.eq("category_id", f.categoryId);
  if (f.q) {
    const p = searchPattern(f.q);
    if (p) query = query.or(`title.ilike.${p},description.ilike.${p}`);
  }
  query = f.view === "abertas" ? query.order("due_date", { nullsFirst: false }) : query.order("updated_at", { ascending: false });
  const rows = unwrap(await query.limit(500), "listar tarefas") as TaskRow[];
  return rows.map(toTask);
}

export async function listTasksDueBetween(db: Db, userId: string, from: DateOnly, to: DateOnly): Promise<Task[]> {
  const rows = unwrap(
    await db
      .from("tasks")
      .select(SELECT)
      .eq("user_id", userId)
      .in("status", ["pending", "in_progress", "done"])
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
      .in("status", ["pending", "in_progress"])
      .lte("due_date", until)
      .limit(200),
    "listar tarefas do painel",
  ) as TaskRow[];
  return rows.map(toTask);
}

export async function countTasks(db: Db, userId: string): Promise<{ open: number; done: number }> {
  const [open, done] = await Promise.all([
    db.from("tasks").select("id", { count: "exact", head: true }).eq("user_id", userId).in("status", ["pending", "in_progress"]),
    db.from("tasks").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("status", "done"),
  ]);
  return { open: open.count ?? 0, done: done.count ?? 0 };
}

export interface TaskInput {
  title: string;
  description: string | null;
  dueDate: DateOnly | null;
  dueTime: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  categoryId: string | null;
}

function toRow(i: TaskInput) {
  return {
    title: i.title,
    description: i.description,
    due_date: i.dueDate,
    due_time: i.dueDate ? i.dueTime : null,
    priority: i.priority,
    status: i.status,
    category_id: i.categoryId,
  };
}

export async function createTask(db: Db, input: TaskInput, subtasks: string[]): Promise<string> {
  const row = unwrap(
    await db
      .from("tasks")
      .insert({ ...toRow(input), completed_at: input.status === "done" ? new Date().toISOString() : null })
      .select("id")
      .single(),
    "criar tarefa",
  ) as { id: string };
  if (subtasks.length) {
    unwrap(
      await db.from("task_subtasks").insert(subtasks.map((title, position) => ({ task_id: row.id, title, position }))),
      "criar subtarefas",
    );
  }
  return row.id;
}

export async function updateTask(db: Db, userId: string, id: string, input: TaskInput): Promise<void> {
  const current = unwrap(
    await db.from("tasks").select("status, completed_at").eq("id", id).eq("user_id", userId).single(),
    "ler tarefa",
  ) as { status: TaskStatus; completed_at: string | null };
  const completedAt =
    input.status === "done" ? (current.status === "done" ? current.completed_at : new Date().toISOString()) : null;
  unwrap(
    await db.from("tasks").update({ ...toRow(input), completed_at: completedAt }).eq("id", id).eq("user_id", userId).select("id").single(),
    "atualizar tarefa",
  );
}

export async function setTaskStatus(db: Db, userId: string, id: string, status: TaskStatus): Promise<void> {
  unwrap(
    await db
      .from("tasks")
      .update({ status, completed_at: status === "done" ? new Date().toISOString() : null })
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .single(),
    "mudar estado da tarefa",
  );
}

export async function deleteTask(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("tasks").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir tarefa");
}

export async function addSubtask(db: Db, taskId: string, title: string): Promise<void> {
  const max = await db.from("task_subtasks").select("position").eq("task_id", taskId).order("position", { ascending: false }).limit(1);
  const position = ((max.data?.[0] as { position?: number } | undefined)?.position ?? -1) + 1;
  unwrap(await db.from("task_subtasks").insert({ task_id: taskId, title, position }).select("id").single(), "criar subtarefa");
}

export async function setSubtaskDone(db: Db, userId: string, id: string, done: boolean): Promise<void> {
  unwrap(await db.from("task_subtasks").update({ done }).eq("id", id).eq("user_id", userId).select("id").single(), "marcar subtarefa");
}

export async function deleteSubtask(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("task_subtasks").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir subtarefa");
}
