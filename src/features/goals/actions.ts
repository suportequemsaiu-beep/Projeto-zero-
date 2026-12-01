"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, optionalText, optionalUuid, requiredText, runAction, uuid } from "@/lib/data/actions";
import { isDateOnly } from "@/lib/dates";
import * as repo from "./repo";
import { GOAL_STATUSES, PROGRESS_MODES } from "./types";

const progressField = z
  .union([z.string(), z.number()])
  .optional()
  .transform((v) => (v === undefined || v === "" ? 0 : Number(v)))
  .pipe(z.number().int("Use um número inteiro.").min(0, "Entre 0 e 100.").max(100, "Entre 0 e 100."));

const goalSchema = z.object({
  title: requiredText(160, "Dê um nome à meta."),
  description: optionalText(5000),
  categoryId: optionalUuid,
  dueDate: z
    .string()
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || isDateOnly(v), "Data inválida."),
  progressMode: z.enum(PROGRESS_MODES),
  manualProgress: progressField,
  status: z.enum(GOAL_STATUSES).default("active"),
  steps: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (Array.isArray(v) ? v : v ? [v] : []).map((s) => s.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(200, "Etapa muito longa.")).max(100, "No máximo 100 etapas.")),
});

function revalidateGoals() {
  revalidatePath("/metas");
  revalidatePath("/inicio");
}

export async function createGoalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(goalSchema, formToObject(formData), async ({ db, data }) => {
    const { steps, ...goal } = data;
    await repo.createGoal(db, goal, steps);
    revalidateGoals();
    return "Meta criada.";
  });
}

export async function updateGoalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(goalSchema.and(z.object({ id: uuid })), formToObject(formData), async ({ db, user, data }) => {
    const { id, steps: _s, ...goal } = data;
    void _s;
    await repo.updateGoal(db, user.id, id, goal);
    revalidateGoals();
    return "Meta atualizada.";
  });
}

const patchSchema = z.object({
  id: uuid,
  status: z.enum(GOAL_STATUSES).optional(),
  archived: z.boolean().optional(),
  manualProgress: z.number().int().min(0).max(100).optional(),
});
export async function patchGoalAction(id: string, patch: { status?: string; archived?: boolean; manualProgress?: number }): Promise<ActionState> {
  return runAction(patchSchema, { id, ...patch }, async ({ db, user, data }) => {
    const { id: goalId, ...rest } = data;
    await repo.patchGoal(db, user.id, goalId, rest);
    revalidateGoals();
    if (rest.archived !== undefined) return rest.archived ? "Meta arquivada." : "Meta restaurada.";
    if (rest.status === "completed") return "Meta concluída. Parabéns!";
    if (rest.status === "interrupted") return "Meta interrompida.";
    if (rest.status === "active") return "Meta retomada.";
    return "Progresso salvo.";
  });
}

export async function deleteGoalAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteGoal(db, user.id, data.id);
    revalidateGoals();
    return "Meta excluída.";
  });
}

export async function addGoalStepAction(goalId: string, title: string): Promise<ActionState> {
  return runAction(z.object({ goalId: uuid, title: requiredText(200, "Escreva a etapa.") }), { goalId, title }, async ({ db, data }) => {
    await repo.addGoalStep(db, data.goalId, data.title);
    revalidateGoals();
    return "Etapa adicionada.";
  });
}

export async function setGoalStepDoneAction(id: string, done: boolean): Promise<ActionState> {
  return runAction(z.object({ id: uuid, done: z.boolean() }), { id, done }, async ({ db, user, data }) => {
    await repo.setGoalStepDone(db, user.id, data.id, data.done);
    revalidateGoals();
    return "";
  });
}

export async function deleteGoalStepAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteGoalStep(db, user.id, data.id);
    revalidateGoals();
    return "Etapa removida.";
  });
}
