"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, optionalText, optionalUuid, requiredText, runAction, uuid } from "@/lib/data/actions";
import { isDateOnly } from "@/lib/dates";
import * as repo from "./repo";
import { TASK_PRIORITIES, TASK_STATUSES } from "./types";

const dateField = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || isDateOnly(v), "Data inválida.");
const timeField = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), "Hora inválida.");

const taskSchema = z
  .object({
    title: requiredText(200, "Dê um título à tarefa."),
    description: optionalText(5000),
    dueDate: dateField,
    dueTime: timeField,
    priority: z.enum(TASK_PRIORITIES),
    status: z.enum(TASK_STATUSES).default("pending"),
    categoryId: optionalUuid,
    subtasks: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .transform((v) => (Array.isArray(v) ? v : v ? [v] : []).map((s) => s.trim()).filter(Boolean))
      .pipe(z.array(z.string().max(200, "Subtarefa muito longa.")).max(50, "No máximo 50 subtarefas.")),
  })
  .refine((v) => !v.dueTime || v.dueDate, { path: ["dueTime"], message: "Escolha a data para definir um horário." });

function revalidateTasks() {
  revalidatePath("/tarefas");
  revalidatePath("/inicio");
  revalidatePath("/agenda");
}

export async function createTaskAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const input = formToObject(formData);
  return runAction(taskSchema, input, async ({ db, data }) => {
    const { subtasks, ...task } = data;
    await repo.createTask(db, task, subtasks);
    revalidateTasks();
    return "Tarefa criada.";
  });
}

export async function updateTaskAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const input = formToObject(formData);
  return runAction(taskSchema.and(z.object({ id: uuid })), input, async ({ db, user, data }) => {
    const { id, subtasks: _ignored, ...task } = data;
    void _ignored;
    await repo.updateTask(db, user.id, id, task);
    revalidateTasks();
    return "Tarefa atualizada.";
  });
}

const statusSchema = z.object({ id: uuid, status: z.enum(TASK_STATUSES) });
export async function setTaskStatusAction(id: string, status: string): Promise<ActionState> {
  return runAction(statusSchema, { id, status }, async ({ db, user, data }) => {
    await repo.setTaskStatus(db, user.id, data.id, data.status);
    revalidateTasks();
    return data.status === "done"
      ? "Tarefa concluída."
      : data.status === "archived"
        ? "Tarefa arquivada."
        : "Tarefa reaberta.";
  });
}

export async function deleteTaskAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteTask(db, user.id, data.id);
    revalidateTasks();
    return "Tarefa excluída.";
  });
}

export async function addSubtaskAction(taskId: string, title: string): Promise<ActionState> {
  return runAction(z.object({ taskId: uuid, title: requiredText(200, "Escreva a subtarefa.") }), { taskId, title }, async ({ db, data }) => {
    await repo.addSubtask(db, data.taskId, data.title);
    revalidateTasks();
    return "Subtarefa adicionada.";
  });
}

export async function setSubtaskDoneAction(id: string, done: boolean): Promise<ActionState> {
  return runAction(z.object({ id: uuid, done: z.boolean() }), { id, done }, async ({ db, user, data }) => {
    await repo.setSubtaskDone(db, user.id, data.id, data.done);
    revalidateTasks();
    return "";
  });
}

export async function deleteSubtaskAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteSubtask(db, user.id, data.id);
    revalidateTasks();
    return "Subtarefa removida.";
  });
}
