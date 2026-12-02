/**
 * Regras financeiras (Documento Mestre — financeiro manual). Tudo em centavos.
 *
 * Sem dupla contagem:
 * - Compra no cartão (expense + card_id) É despesa do mês/categoria, mas NÃO
 *   mexe no saldo de conta nenhuma.
 * - Pagamento de fatura (card_payment) tira dinheiro da conta e abate a dívida
 *   do cartão, mas NÃO é despesa (a despesa já foi contada na compra).
 * - Transferência entre contas não é receita nem despesa.
 * - "Pendente" (a pagar/receber) não entra no saldo atual, só no previsto.
 */
import { sumCents, type Cents } from "@/lib/money";
import type { Transaction, TxLite } from "./types";

export function accountDelta(tx: TxLite, accountId: string): Cents {
  switch (tx.kind) {
    case "income":
      return tx.accountId === accountId ? tx.amount : 0;
    case "expense":
      return tx.accountId === accountId && !tx.cardId ? -tx.amount : 0;
    case "transfer":
      return (tx.destinationAccountId === accountId ? tx.amount : 0) - (tx.accountId === accountId ? tx.amount : 0);
    case "card_payment":
      return tx.accountId === accountId ? -tx.amount : 0;
  }
}

export function accountBalance(openingBalance: Cents, txs: TxLite[], accountId: string, opts: { includePending?: boolean } = {}): Cents {
  return sumCents([openingBalance, ...txs.filter((t) => opts.includePending || t.status === "settled").map((t) => accountDelta(t, accountId))]);
}

/** Quanto falta pagar no cartão: compras − pagamentos (sem ciclo de fatura). */
export function cardOutstanding(txs: TxLite[], cardId: string): Cents {
  return sumCents(
    txs.map((t) => (t.cardId !== cardId ? 0 : t.kind === "expense" ? t.amount : t.kind === "card_payment" ? -t.amount : 0)),
  );
}

export interface MonthSummary {
  income: Cents;
  expense: Cents;
  result: Cents;
  pendingIncome: Cents;
  pendingExpense: Cents;
}

export function monthSummary(txs: Pick<Transaction, "kind" | "amount" | "status">[]): MonthSummary {
  const pick = (kind: "income" | "expense", status?: "pending") =>
    sumCents(txs.filter((t) => t.kind === kind && (!status || t.status === status)).map((t) => t.amount));
  const income = pick("income");
  const expense = pick("expense");
  return { income, expense, result: income - expense, pendingIncome: pick("income", "pending"), pendingExpense: pick("expense", "pending") };
}

/** Despesas por categoria (maior primeiro). Sem categoria vira chave "". */
export function expensesByCategory(txs: Pick<Transaction, "kind" | "amount" | "categoryId">[]): { categoryId: string; total: Cents }[] {
  const map = new Map<string, Cents>();
  for (const t of txs) if (t.kind === "expense") map.set(t.categoryId ?? "", (map.get(t.categoryId ?? "") ?? 0) + t.amount);
  return [...map.entries()].map(([categoryId, total]) => ({ categoryId, total })).sort((a, b) => b.total - a.total);
}

/** Sinal para exibir o lançamento numa lista geral. */
export function displaySign(tx: Pick<Transaction, "kind">): 1 | -1 | 0 {
  return tx.kind === "income" ? 1 : tx.kind === "expense" ? -1 : 0;
}
