"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, optionalText, requiredText, runAction, uuid } from "@/lib/data/actions";
import { DataError } from "@/lib/data/server";
import { isDateOnly } from "@/lib/dates";
import * as repo from "./repo";
import { ACCOUNT_KINDS } from "./types";
import { dateField, dayOfMonth, money, optionalId, optionalMoney, signedMoney, txSchema } from "./schemas";

function revalidateFinance() {
  revalidatePath("/financas", "layout");
  revalidatePath("/inicio");
}

export async function createTransactionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(txSchema, formToObject(formData), async ({ db, data }) => {
    await repo.createTransaction(db, data);
    revalidateFinance();
    return "Lançamento registrado.";
  });
}

export async function updateTransactionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(z.intersection(z.object({ id: uuid }), txSchema), formToObject(formData), async ({ db, user, data }) => {
    const { id, ...tx } = data;
    await repo.updateTransaction(db, user.id, id, tx);
    revalidateFinance();
    return "Lançamento atualizado.";
  });
}

export async function deleteTransactionAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteTransaction(db, user.id, data.id);
    revalidateFinance();
    return "Lançamento excluído.";
  });
}

// ---------- contas, cartões, categorias ----------
export async function saveAccountAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(
    z.object({ id: optionalId, name: requiredText(60, "Dê um nome à conta."), kind: z.enum(ACCOUNT_KINDS), openingBalance: signedMoney }),
    formToObject(formData),
    async ({ db, user, data }) => {
      await repo.saveAccount(db, user.id, data.id, data);
      revalidateFinance();
      return data.id ? "Conta atualizada." : "Conta criada.";
    },
  );
}

export async function saveCardAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(
    z.object({ id: optionalId, name: requiredText(60, "Dê um nome ao cartão."), creditLimit: optionalMoney, closingDay: dayOfMonth, dueDay: dayOfMonth }),
    formToObject(formData),
    async ({ db, user, data }) => {
      await repo.saveCard(db, user.id, data.id, data);
      revalidateFinance();
      return data.id ? "Cartão atualizado." : "Cartão criado.";
    },
  );
}

export async function saveCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(
    z.object({
      id: optionalId,
      name: requiredText(40, "Dê um nome à categoria."),
      kind: z.enum(["income", "expense"]),
      color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida."),
    }),
    formToObject(formData),
    async ({ db, user, data }) => {
      try {
        await repo.saveCategory(db, user.id, data.id, data);
      } catch (e) {
        if (e instanceof DataError && e.code === "23505") throw new DataError("Já existe uma categoria com esse nome.");
        throw e;
      }
      revalidateFinance();
      return data.id ? "Categoria atualizada." : "Categoria criada.";
    },
  );
}

const archivable = z.enum(["financial_accounts", "credit_cards", "financial_categories", "savings_goals"]);
export async function setArchivedAction(table: string, id: string, on: boolean): Promise<ActionState> {
  return runAction(z.object({ table: archivable, id: uuid, on: z.boolean() }), { table, id, on }, async ({ db, user, data }) => {
    await repo.setArchived(db, user.id, data.table, data.id, data.on);
    revalidateFinance();
    return data.on ? "Arquivado." : "Restaurado.";
  });
}

export async function deleteOwnedAction(table: string, id: string): Promise<ActionState> {
  return runAction(z.object({ table: archivable, id: uuid }), { table, id }, async ({ db, user, data }) => {
    await repo.deleteOwned(db, user.id, data.table, data.id);
    revalidateFinance();
    return "Excluído.";
  });
}

// ---------- orçamentos ----------
const monthField = z.string().regex(/^\d{4}-\d{2}-01$/, "Mês inválido.").refine(isDateOnly, "Mês inválido.");

export async function saveBudgetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(z.object({ categoryId: uuid, month: monthField, amount: money("Informe o limite do mês.") }), formToObject(formData), async ({ db, data }) => {
    await repo.upsertBudget(db, data.categoryId, data.month, data.amount);
    revalidateFinance();
    return "Orçamento salvo.";
  });
}

export async function deleteBudgetAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteBudget(db, user.id, data.id);
    revalidateFinance();
    return "Orçamento removido.";
  });
}

// ---------- reservas ----------
export async function saveSavingsGoalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(
    z.object({
      id: optionalId,
      name: requiredText(80, "Dê um nome à reserva."),
      targetAmount: money("Informe quanto quer juntar."),
      targetDate: z
        .string()
        .optional()
        .transform((v) => (v ? v : null))
        .refine((v) => v === null || isDateOnly(v), "Data inválida."),
    }),
    formToObject(formData),
    async ({ db, user, data }) => {
      await repo.saveSavingsGoal(db, user.id, data.id, data);
      revalidateFinance();
      return data.id ? "Reserva atualizada." : "Reserva criada.";
    },
  );
}

export async function addContributionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(
    z.object({
      goalId: uuid,
      direction: z.enum(["in", "out"]),
      amount: money(),
      contributedOn: dateField(),
      note: optionalText(200),
    }),
    formToObject(formData),
    async ({ db, data }) => {
      await repo.addContribution(db, data.goalId, {
        amount: data.direction === "out" ? -data.amount : data.amount,
        contributedOn: data.contributedOn,
        note: data.note,
      });
      revalidateFinance();
      return data.direction === "out" ? "Retirada registrada." : "Valor guardado.";
    },
  );
}

export async function deleteContributionAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteContribution(db, user.id, data.id);
    revalidateFinance();
    return "Movimento removido.";
  });
}

export async function deleteSavingsGoalAction(id: string): Promise<ActionState> {
  return runAction(z.object({ id: uuid }), { id }, async ({ db, user, data }) => {
    await repo.deleteSavingsGoal(db, user.id, data.id);
    revalidateFinance();
    return "Reserva excluída.";
  });
}
