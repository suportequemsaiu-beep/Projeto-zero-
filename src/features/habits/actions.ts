"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, optionalText, optionalUuid, requiredText, runAction, uuid } from "@/lib/data/actions";
import { DataError } from "@/lib/data/server";
import { compareDates, isDateOnly, todayIn } from "@/lib/dates";
import { getUserTimezone } from "@/features/planner/categories";
import * as repo from "./repo";
import { HABIT_FREQUENCIES, HABIT_TRACKING } from "./types";

const intField = z
  .string()
  .optional()
  .transform((v) => (v ? Number(v.replace(",", ".")) : null));

const habitSchema = z
  .object({
    title: requiredText(120, "Dê um nome ao hábito."),
    description: optionalText(2000),
    categoryId: optionalUuid,
    frequency: z.enum(HABIT_FREQUENCIES),
    weekdays: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .transform((v) => [...new Set((Array.isArray(v) ? v : v ? [v] : []).map(Number))])
      .pipe(z.array(z.number().int().min(0).max(6))),
    timesPerWeek: intField.pipe(z.number().int().min(1, "Entre 1 e 7.").max(7, "Entre 1 e 7.").nullable()),
    tracking: z.enum(HABIT_TRACKING),
    target: intField.pipe(z.number().positive("Use um número maior que zero.").max(99999, "Valor muito alto.").nullable()),
    unit: optionalText(20),
  })
  .superRefine((v, ctx) => {
    if (v.frequency === "custom" && v.weekdays.length === 0)
      ctx.addIssue({ code: "custom", path: ["weekdays"], message: "Escolha pelo menos um dia." });
    if (v.frequency === "weekly" && !v.timesPerWeek)
      ctx.addIssue({ code: "custom", path: ["timesPerWeek"], message: "Quantas vezes por semana?" });
    if (v.tracking === "quantity" && !v.target)
      ctx.addIssue({ code: "custom", path: ["target"], message: "Informe a meta diária." });
    if (v.target !== null && Math.round(v.target * 100) !== v.target * 100)
      ctx.addIssue({ code: "custom", path: ["target"], message: "Use no máximo 2 casas decimais." });
  });

function revalidateHabits() {
  revalidatePath("/habitos");
  revalidatePath("/inicio");
}

export async function createHabitAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(habitSchema, formToObject(formData), async ({ db, data }) => {
    await repo.createHabit(db, data);
    revalidateHabits();
    return "Hábito criado.";
  });
}

export async function updateHabitAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(habitSchema.and(z.object({ id: uuid })), formToObject(formData), async ({ db, user, data }) => {
    const { id, ...input } = data;
    await repo.updateHabit(db, user.id, id, input);
    revalidateHabits();
    return "Hábito atualizado.";
  });
}

const flagSchema = z.object({ id: uuid, flag: z.enum(["pause", "archive"]), on: z.boolean() });
export async function setHabitFlagAction(id: string, flag: "pause" | "archive", on: boolean): Promise<ActionState> {
  return runAction(flagSchema, { id, flag, on }, async ({ db, user, data }) => {
    await repo.setHabitFlag(db, user.id, data.id, data.flag === "pause" ? "paused_at" : "archived_at", data.on);
    revalidateHabits();
    if (data.flag === "pause") return data.on ? "Hábito pausado." : "Hábito retomado.";
    return data.on ? "Hábito arquivado." : "Hábito restaurado.";
  });
}

export async function deleteHabitAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteHabit(db, user.id, data.id);
    revalidateHabits();
    return "Hábito excluído.";
  });
}

const entrySchema = z.object({
  habitId: uuid,
  date: z.string().refine(isDateOnly, "Data inválida."),
  value: z.number().min(0).max(99999).refine((v) => Math.round(v * 100) === v * 100, "Use no máximo 2 casas decimais."),
});

/** Registra (ou apaga, com 0) o valor de um dia. Não aceita datas futuras. */
export async function setHabitEntryAction(habitId: string, date: string, value: number): Promise<ActionState> {
  return runAction(entrySchema, { habitId, date, value }, async ({ db, user, data }) => {
    const today = todayIn(await getUserTimezone(db));
    if (compareDates(data.date, today) > 0) throw new DataError("Não dá para registrar dias futuros.");
    await repo.setHabitEntry(db, user.id, data.habitId, data.date, data.value);
    revalidateHabits();
    return "";
  });
}
