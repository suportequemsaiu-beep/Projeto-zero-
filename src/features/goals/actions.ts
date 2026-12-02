"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, optionalText, optionalUuid, requiredText, runAction, uuid } from "@/lib/data/actions";
import { isDateOnly, todayIn } from "@/lib/dates";
import { getUserTimezone } from "@/features/planner/categories";
import * as repo from "./repo";
import { EDITABLE_GOAL_STATUSES, GOAL_STATUSES, GOAL_TYPES } from "./types";

const optionalDate = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || isDateOnly(v), "Data inválida.");

/** "1.234,5" → 1234.5; "2.5" → 2.5 (com vírgula, o ponto é milhar). */
function parseDecimal(v: string): number {
  const t = v.trim();
  return Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
}

/** Número decimal (aceita vírgula) com até 2 casas. */
const decimal = (msg: string) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? parseDecimal(v) : null))
    .pipe(
      z
        .number({ error: msg })
        .positive("Use um número maior que zero.")
        .max(999_999_999, "Valor muito alto.")
        .refine((n) => Math.round(n * 100) === n * 100, "Use no máximo 2 casas decimais.")
        .nullable(),
    );

const commonFields = {
  title: requiredText(160, "Dê um nome à meta."),
  description: optionalText(5000),
  categoryId: optionalUuid,
  startsOn: optionalDate,
  dueDate: optionalDate,
  targetValue: decimal("Informe o alvo."),
  unit: optionalText(32),
};

function checkDates(v: { startsOn: string | null; dueDate: string | null }, ctx: z.RefinementCtx) {
  if (v.startsOn && v.dueDate && v.dueDate < v.startsOn)
    ctx.addIssue({ code: "custom", path: ["dueDate"], message: "O prazo não pode ser antes do início." });
}

const createSchema = z
  .object({
    ...commonFields,
    type: z.enum(GOAL_TYPES),
    steps: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .transform((v) => (Array.isArray(v) ? v : v ? [v] : []).map((s) => s.trim()).filter(Boolean))
      .pipe(z.array(z.string().max(180, "Etapa muito longa.")).max(100, "No máximo 100 etapas.")),
  })
  .superRefine((v, ctx) => {
    checkDates(v, ctx);
    if (v.type === "numeric") {
      if (!v.targetValue) ctx.addIssue({ code: "custom", path: ["targetValue"], message: "Informe o alvo." });
      if (!v.unit) ctx.addIssue({ code: "custom", path: ["unit"], message: "Informe a unidade (ex.: livros, km, %)." });
    }
  });

const updateSchema = z
  .object({ ...commonFields, id: uuid, status: z.enum(EDITABLE_GOAL_STATUSES) })
  .superRefine((v, ctx) => checkDates(v, ctx));

function revalidateGoals() {
  revalidatePath("/metas");
  revalidatePath("/inicio");
}

export async function createGoalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(createSchema, formToObject(formData), async ({ db, user, data }) => {
    const { steps, startsOn, ...goal } = data;
    const today = todayIn(await getUserTimezone(db, user.id));
    await repo.createGoal(db, user.id, { ...goal, startsOn: startsOn ?? today }, steps);
    revalidateGoals();
    return "Meta criada.";
  });
}

export async function updateGoalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(updateSchema, formToObject(formData), async ({ db, user, data }) => {
    const { id, startsOn, ...goal } = data;
    const today = todayIn(await getUserTimezone(db, user.id));
    await repo.updateGoal(db, user.id, id, { ...goal, startsOn: startsOn ?? today });
    revalidateGoals();
    return "Meta atualizada.";
  });
}

export async function setGoalStatusAction(id: string, status: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid, status: z.enum(GOAL_STATUSES) }), { id, status }, async ({ db, user, data }) => {
    await repo.setGoalStatus(db, user.id, data.id, data.status);
    revalidateGoals();
    switch (data.status) {
      case "completed":
        return "Meta concluída. Parabéns!";
      case "archived":
        return "Meta arquivada.";
      case "paused":
        return "Meta pausada.";
      default:
        return "Meta retomada.";
    }
  });
}

const progressSchema = z.object({
  goalId: uuid,
  amount: z
    .number()
    .refine((n) => n !== 0, "Informe um valor.")
    .refine((n) => Math.abs(n) <= 999_999_999, "Valor muito alto.")
    .refine((n) => Math.round(n * 100) === n * 100, "Use no máximo 2 casas decimais."),
  note: optionalText(1000),
});
export async function addGoalProgressAction(goalId: string, amount: number, note?: string): Promise<ActionState> {
  return runAction(progressSchema, { goalId, amount, note }, async ({ db, user, data }) => {
    await repo.addGoalProgress(db, user.id, data.goalId, data.amount, data.note);
    revalidateGoals();
    return data.amount > 0 ? "Progresso registrado." : "Progresso corrigido.";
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
  return runAction(
    z.object({ goalId: uuid, title: requiredText(180, "Escreva a etapa.") }),
    { goalId, title },
    async ({ db, user, data }) => {
      await repo.addGoalStep(db, user.id, data.goalId, data.title);
      revalidateGoals();
      return "Etapa adicionada.";
    },
  );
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
