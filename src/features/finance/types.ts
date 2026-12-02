import type { Cents } from "@/lib/money";
import type { DateOnly } from "@/lib/dates";

export const TX_KINDS = ["expense", "income", "transfer", "card_payment"] as const;
export type TxKind = (typeof TX_KINDS)[number];
export const TX_KIND_LABEL: Record<TxKind, string> = {
  expense: "Despesa",
  income: "Receita",
  transfer: "Transferência",
  card_payment: "Pagamento de fatura",
};

export const ACCOUNT_KINDS = ["checking", "savings", "wallet", "investment", "other"] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];
export const ACCOUNT_KIND_LABEL: Record<AccountKind, string> = {
  checking: "Conta corrente",
  savings: "Poupança",
  wallet: "Carteira / dinheiro",
  investment: "Investimento",
  other: "Outra",
};

export interface Account {
  id: string;
  name: string;
  kind: AccountKind;
  openingBalance: Cents;
  archivedAt: string | null;
}

export interface Card {
  id: string;
  name: string;
  creditLimit: Cents | null;
  /** Informativo apenas — ciclo de fatura ainda não implementado (pendência de produto). */
  closingDay: number | null;
  dueDay: number | null;
  archivedAt: string | null;
}

export interface FinanceCategory {
  id: string;
  name: string;
  kind: "income" | "expense";
  color: string;
  archivedAt: string | null;
}

export interface Transaction {
  id: string;
  kind: TxKind;
  amount: Cents; // sempre > 0; o sentido vem do tipo
  description: string;
  occurredOn: DateOnly;
  status: "settled" | "pending";
  accountId: string | null;
  destinationAccountId: string | null;
  cardId: string | null;
  categoryId: string | null;
  notes: string | null;
}

/** Forma mínima usada para saldos (carregada para todo o histórico). */
export type TxLite = Pick<Transaction, "kind" | "amount" | "status" | "accountId" | "destinationAccountId" | "cardId">;

export interface Budget {
  id: string;
  categoryId: string;
  month: DateOnly; // YYYY-MM-01
  amount: Cents;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: Cents;
  targetDate: DateOnly | null;
  archivedAt: string | null;
  saved: Cents;
  contributions: { id: string; amount: Cents; contributedOn: DateOnly; note: string | null }[];
}
