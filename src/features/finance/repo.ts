import "server-only";
/**
 * Repositório financeiro. ATENÇÃO: schema PROVISÓRIO local — o schema real
 * tem mais estruturas (parcelas, faturas, recorrências, alertas) que dependem
 * de decisões de produto ainda pendentes (docs/PENDENCIAS.md).
 *
 * Valores: numeric no banco ↔ centavos inteiros no app (lib/money).
 */
import { DataError, unwrap, type Db } from "@/lib/data/server";
import { searchPattern } from "@/lib/data/search";
import { centsToDecimal, decimalToCents, type Cents } from "@/lib/money";
import type { DateOnly } from "@/lib/dates";
import type { Account, AccountKind, Budget, Card, FinanceCategory, SavingsGoal, Transaction, TxKind, TxLite } from "./types";

// ---------- contas e cartões ----------
export async function listAccounts(db: Db, userId: string): Promise<Account[]> {
  const rows = unwrap(
    await db.from("financial_accounts").select("id, name, kind, opening_balance, archived_at").eq("user_id", userId).order("name"),
    "listar contas",
  ) as { id: string; name: string; kind: AccountKind; opening_balance: string; archived_at: string | null }[];
  return rows.map((r) => ({ id: r.id, name: r.name, kind: r.kind, openingBalance: decimalToCents(r.opening_balance), archivedAt: r.archived_at }));
}

export async function listCards(db: Db, userId: string): Promise<Card[]> {
  const rows = unwrap(
    await db.from("credit_cards").select("id, name, credit_limit, closing_day, due_day, archived_at").eq("user_id", userId).order("name"),
    "listar cartões",
  ) as { id: string; name: string; credit_limit: string | null; closing_day: number | null; due_day: number | null; archived_at: string | null }[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    creditLimit: r.credit_limit === null ? null : decimalToCents(r.credit_limit),
    closingDay: r.closing_day,
    dueDay: r.due_day,
    archivedAt: r.archived_at,
  }));
}

export async function saveAccount(db: Db, userId: string, id: string | null, a: { name: string; kind: AccountKind; openingBalance: Cents }) {
  const row = { name: a.name, kind: a.kind, opening_balance: centsToDecimal(a.openingBalance) };
  if (id) unwrap(await db.from("financial_accounts").update(row).eq("id", id).eq("user_id", userId).select("id").single(), "salvar conta");
  else unwrap(await db.from("financial_accounts").insert(row).select("id").single(), "criar conta");
}

export async function saveCard(db: Db, userId: string, id: string | null, c: { name: string; creditLimit: Cents | null; closingDay: number | null; dueDay: number | null }) {
  const row = { name: c.name, credit_limit: c.creditLimit === null ? null : centsToDecimal(c.creditLimit), closing_day: c.closingDay, due_day: c.dueDay };
  if (id) unwrap(await db.from("credit_cards").update(row).eq("id", id).eq("user_id", userId).select("id").single(), "salvar cartão");
  else unwrap(await db.from("credit_cards").insert(row).select("id").single(), "criar cartão");
}

type ArchivableTable = "financial_accounts" | "credit_cards" | "financial_categories" | "savings_goals";
export async function setArchived(db: Db, userId: string, table: ArchivableTable, id: string, on: boolean) {
  unwrap(
    await db.from(table).update({ archived_at: on ? new Date().toISOString() : null }).eq("id", id).eq("user_id", userId).select("id").single(),
    "arquivar",
  );
}

/** Exclui se não houver lançamentos ligados; senão orienta a arquivar. */
export async function deleteOwned(db: Db, userId: string, table: ArchivableTable, id: string) {
  const res = await db.from(table).delete().eq("id", id).eq("user_id", userId).select("id");
  if (res.error?.code === "23503") throw new DataError("Há lançamentos ligados a este item. Arquive em vez de excluir para manter o histórico.", "23503");
  const rows = unwrap(res, "excluir") as unknown[];
  if (!rows.length) throw new DataError("Registro não encontrado.");
}

// ---------- categorias ----------
export async function listFinanceCategories(db: Db, userId: string): Promise<FinanceCategory[]> {
  const rows = unwrap(
    await db.from("financial_categories").select("id, name, kind, color, archived_at").eq("user_id", userId).order("name"),
    "listar categorias",
  ) as { id: string; name: string; kind: "income" | "expense"; color: string; archived_at: string | null }[];
  return rows.map((r) => ({ id: r.id, name: r.name, kind: r.kind, color: r.color, archivedAt: r.archived_at }));
}

export async function saveCategory(db: Db, userId: string, id: string | null, c: { name: string; kind: "income" | "expense"; color: string }) {
  if (id) unwrap(await db.from("financial_categories").update({ name: c.name, color: c.color }).eq("id", id).eq("user_id", userId).select("id").single(), "salvar categoria");
  else unwrap(await db.from("financial_categories").insert({ name: c.name, kind: c.kind, color: c.color }).select("id").single(), "criar categoria");
}

// ---------- lançamentos ----------
interface TxRow {
  id: string;
  kind: TxKind;
  amount: string;
  description: string;
  occurred_on: string;
  status: "settled" | "pending";
  account_id: string | null;
  destination_account_id: string | null;
  card_id: string | null;
  category_id: string | null;
  notes: string | null;
}
const TX_SELECT = "id, kind, amount, description, occurred_on, status, account_id, destination_account_id, card_id, category_id, notes";
const toTx = (r: TxRow): Transaction => ({
  id: r.id,
  kind: r.kind,
  amount: decimalToCents(r.amount),
  description: r.description,
  occurredOn: r.occurred_on,
  status: r.status,
  accountId: r.account_id,
  destinationAccountId: r.destination_account_id,
  cardId: r.card_id,
  categoryId: r.category_id,
  notes: r.notes,
});

export interface TxFilters {
  from: DateOnly;
  to: DateOnly;
  kind?: TxKind;
  accountId?: string;
  cardId?: string;
  categoryId?: string;
  q?: string;
}

export async function listTransactions(db: Db, userId: string, f: TxFilters): Promise<Transaction[]> {
  let q = db.from("financial_transactions").select(TX_SELECT).eq("user_id", userId).gte("occurred_on", f.from).lte("occurred_on", f.to);
  if (f.kind) q = q.eq("kind", f.kind);
  if (f.accountId) q = q.or(`account_id.eq.${f.accountId},destination_account_id.eq.${f.accountId}`);
  if (f.cardId) q = q.eq("card_id", f.cardId);
  if (f.categoryId) q = q.eq("category_id", f.categoryId);
  if (f.q) {
    const p = searchPattern(f.q);
    if (p) q = q.or(`description.ilike.${p},notes.ilike.${p}`);
  }
  const rows = unwrap(await q.order("occurred_on", { ascending: false }).order("created_at", { ascending: false }).limit(2000), "listar lançamentos") as TxRow[];
  return rows.map(toTx);
}

/**
 * Todos os lançamentos (forma mínima) para saldos de contas e cartões.
 * TODO(schema real): trocar por view/RPC agregada no banco.
 */
export async function listAllTxLite(db: Db, userId: string): Promise<TxLite[]> {
  const rows = unwrap(
    await db.from("financial_transactions").select("kind, amount, status, account_id, destination_account_id, card_id").eq("user_id", userId).limit(50000),
    "calcular saldos",
  ) as Pick<TxRow, "kind" | "amount" | "status" | "account_id" | "destination_account_id" | "card_id">[];
  return rows.map((r) => ({
    kind: r.kind,
    amount: decimalToCents(r.amount),
    status: r.status,
    accountId: r.account_id,
    destinationAccountId: r.destination_account_id,
    cardId: r.card_id,
  }));
}

export type TxInput = Omit<Transaction, "id">;
const txRow = (t: TxInput) => ({
  kind: t.kind,
  amount: centsToDecimal(t.amount),
  description: t.description,
  occurred_on: t.occurredOn,
  status: t.status,
  account_id: t.accountId,
  destination_account_id: t.destinationAccountId,
  card_id: t.cardId,
  category_id: t.categoryId,
  notes: t.notes,
});

export async function createTransaction(db: Db, t: TxInput) {
  unwrap(await db.from("financial_transactions").insert(txRow(t)).select("id").single(), "criar lançamento");
}
export async function updateTransaction(db: Db, userId: string, id: string, t: TxInput) {
  unwrap(await db.from("financial_transactions").update(txRow(t)).eq("id", id).eq("user_id", userId).select("id").single(), "atualizar lançamento");
}
export async function deleteTransaction(db: Db, userId: string, id: string) {
  unwrap(await db.from("financial_transactions").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir lançamento");
}

// ---------- orçamentos ----------
export async function listBudgets(db: Db, userId: string, month: DateOnly): Promise<Budget[]> {
  const rows = unwrap(await db.from("budgets").select("id, category_id, month, amount").eq("user_id", userId).eq("month", month), "listar orçamentos") as {
    id: string;
    category_id: string;
    month: string;
    amount: string;
  }[];
  return rows.map((r) => ({ id: r.id, categoryId: r.category_id, month: r.month, amount: decimalToCents(r.amount) }));
}
export async function upsertBudget(db: Db, categoryId: string, month: DateOnly, amount: Cents) {
  unwrap(
    await db.from("budgets").upsert({ category_id: categoryId, month, amount: centsToDecimal(amount) }, { onConflict: "user_id,category_id,month" }).select("id").single(),
    "salvar orçamento",
  );
}
export async function deleteBudget(db: Db, userId: string, id: string) {
  unwrap(await db.from("budgets").delete().eq("id", id).eq("user_id", userId).select("id").single(), "remover orçamento");
}

// ---------- reservas ----------
export async function listSavingsGoals(db: Db, userId: string): Promise<SavingsGoal[]> {
  const rows = unwrap(
    await db
      .from("savings_goals")
      .select("id, name, target_amount, target_date, archived_at, savings_contributions(id, amount, contributed_on, note)")
      .eq("user_id", userId)
      .order("created_at"),
    "listar reservas",
  ) as {
    id: string;
    name: string;
    target_amount: string;
    target_date: string | null;
    archived_at: string | null;
    savings_contributions: { id: string; amount: string; contributed_on: string; note: string | null }[];
  }[];
  return rows.map((r) => {
    const contributions = (r.savings_contributions ?? [])
      .map((c) => ({ id: c.id, amount: decimalToCents(c.amount), contributedOn: c.contributed_on, note: c.note }))
      .sort((a, b) => (a.contributedOn < b.contributedOn ? 1 : -1));
    return {
      id: r.id,
      name: r.name,
      targetAmount: decimalToCents(r.target_amount),
      targetDate: r.target_date,
      archivedAt: r.archived_at,
      saved: contributions.reduce((s, c) => s + c.amount, 0),
      contributions,
    };
  });
}
export async function saveSavingsGoal(db: Db, userId: string, id: string | null, g: { name: string; targetAmount: Cents; targetDate: DateOnly | null }) {
  const row = { name: g.name, target_amount: centsToDecimal(g.targetAmount), target_date: g.targetDate };
  if (id) unwrap(await db.from("savings_goals").update(row).eq("id", id).eq("user_id", userId).select("id").single(), "salvar reserva");
  else unwrap(await db.from("savings_goals").insert(row).select("id").single(), "criar reserva");
}
export async function addContribution(db: Db, goalId: string, c: { amount: Cents; contributedOn: DateOnly; note: string | null }) {
  unwrap(
    await db.from("savings_contributions").insert({ goal_id: goalId, amount: centsToDecimal(c.amount), contributed_on: c.contributedOn, note: c.note }).select("id").single(),
    "registrar movimento",
  );
}
export async function deleteContribution(db: Db, userId: string, id: string) {
  unwrap(await db.from("savings_contributions").delete().eq("id", id).eq("user_id", userId).select("id").single(), "remover movimento");
}
export async function deleteSavingsGoal(db: Db, userId: string, id: string) {
  unwrap(await db.from("savings_goals").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir reserva");
}
