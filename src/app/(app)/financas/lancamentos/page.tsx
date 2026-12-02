import type { Metadata } from "next";
import { dataContext } from "@/lib/data/server";
import { endOfMonth } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import { financeBase, parseMonth, type SP } from "@/features/finance/server";
import { listTransactions } from "@/features/finance/repo";
import { monthSummary } from "@/features/finance/logic";
import { TX_KINDS, type TxKind } from "@/features/finance/types";
import { MonthSwitcher } from "@/features/finance/components/month-switcher";
import { NewTransactionButton } from "@/features/finance/components/new-transaction-button";
import { TransactionsList } from "@/features/finance/components/transactions-list";

export const metadata: Metadata = { title: "Lançamentos" };
const UUID = /^[0-9a-f-]{36}$/i;

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const { db, user } = await dataContext();
  const { refs, today } = await financeBase(db, user.id);
  const month = parseMonth(sp, today);
  const filters = {
    from: month,
    to: endOfMonth(month),
    kind: TX_KINDS.includes(one("tipo") as TxKind) ? (one("tipo") as TxKind) : undefined,
    accountId: UUID.test(one("conta") ?? "") ? one("conta") : undefined,
    cardId: UUID.test(one("cartao") ?? "") ? one("cartao") : undefined,
    categoryId: UUID.test(one("categoria") ?? "") ? one("categoria") : undefined,
    q: one("q")?.slice(0, 80) || undefined,
  };
  const txs = await listTransactions(db, user.id, filters);
  const s = monthSummary(txs);
  const hasFilters = Boolean(filters.kind || filters.accountId || filters.cardId || filters.categoryId || filters.q);
  const keep = Object.entries({ tipo: filters.kind, conta: filters.accountId, cartao: filters.cardId, categoria: filters.categoryId, q: filters.q })
    .filter(([, v]) => v)
    .map(([k, v]) => `&${k}=${encodeURIComponent(v!)}`)
    .join("");
  return (
    <>
      <div className="row-between">
        <MonthSwitcher month={month} basePath="/financas/lancamentos" extra={keep} />
        <NewTransactionButton refs={refs} defaultDate={month.slice(0, 7) === today.slice(0, 7) ? today : month} />
      </div>
      <p className="muted" style={{ margin: 0 }} data-testid="tx-totals">
        {txs.length} lançamento{txs.length === 1 ? "" : "s"} · receitas {formatBRL(s.income)} · despesas {formatBRL(s.expense)}
      </p>
      <TransactionsList key={JSON.stringify(filters)} txs={txs} refs={refs} today={today} hasFilters={hasFilters} />
    </>
  );
}
