import type { Metadata } from "next";
import Link from "next/link";
import { dataContext } from "@/lib/data/server";
import { addDays, addMonths, endOfMonth, formatMonthYear } from "@/lib/dates";
import { formatBRL, percentOf } from "@/lib/money";
import { financeBase, parseMonth, type SP } from "@/features/finance/server";
import { listAllTxLite, listBudgets, listTransactions } from "@/features/finance/repo";
import { accountBalance, cardOutstanding, expensesByCategory, monthSummary } from "@/features/finance/logic";
import { MonthSwitcher } from "@/features/finance/components/month-switcher";
import { NewTransactionButton } from "@/features/finance/components/new-transaction-button";

export const metadata: Metadata = { title: "Finanças" };

export default async function FinanceOverview({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { db, user } = await dataContext();
  const { refs, today } = await financeBase(db, user.id);
  const month = parseMonth(sp, today);
  const sixAgo = addMonths(month, -5);
  const [history, all, budgets] = await Promise.all([
    listTransactions(db, user.id, { from: sixAgo, to: endOfMonth(month) }),
    listAllTxLite(db, user.id),
    listBudgets(db, user.id, month),
  ]);
  const monthTxs = history.filter((t) => t.occurredOn >= month);
  const s = monthSummary(monthTxs);
  const cats = expensesByCategory(monthTxs);
  const catById = new Map(refs.categories.map((c) => [c.id, c]));
  const activeAccounts = refs.accounts.filter((a) => !a.archivedAt);
  const balances = activeAccounts.map((a) => ({ a, value: accountBalance(a.openingBalance, all, a.id) }));
  const totalBalance = balances.reduce((sum, b) => sum + b.value, 0);
  const cards = refs.cards.filter((c) => !c.archivedAt).map((c) => ({ c, owed: cardOutstanding(all, c.id) }));
  const months = Array.from({ length: 6 }, (_, i) => addMonths(sixAgo, i)).map((m) => {
    const end = addDays(addMonths(m, 1), -1);
    const sm = monthSummary(history.filter((t) => t.occurredOn >= m && t.occurredOn <= end));
    return { m, ...sm };
  });
  const maxBar = Math.max(1, ...months.flatMap((x) => [x.income, x.expense]));
  const spentByCat = Object.fromEntries(cats.map((c) => [c.categoryId, c.total]));
  const isEmpty = refs.accounts.length === 0 && refs.cards.length === 0;

  return (
    <>
      <div className="row-between">
        <MonthSwitcher month={month} basePath="/financas" />
        <NewTransactionButton refs={refs} defaultDate={month.slice(0, 7) === today.slice(0, 7) ? today : month} />
      </div>

      {isEmpty ? (
        <div className="alert alert-warning">
          Comece cadastrando suas contas (e cartões, se usar) em <Link href="/financas/contas">Contas e cartões</Link>. Depois é só registrar os lançamentos.
        </div>
      ) : null}

      <div className="dash-grid" aria-label={`Resumo de ${formatMonthYear(month)}`}>
        <div className="card stat">
          <span className="stat-label">Receitas</span>
          <span className="stat-value amount-in" data-testid="sum-income">
            {formatBRL(s.income)}
          </span>
          {s.pendingIncome ? <span className="muted">{formatBRL(s.pendingIncome)} a receber</span> : null}
        </div>
        <div className="card stat">
          <span className="stat-label">Despesas</span>
          <span className="stat-value amount-out" data-testid="sum-expense">
            {formatBRL(s.expense)}
          </span>
          {s.pendingExpense ? <span className="muted">{formatBRL(s.pendingExpense)} a pagar</span> : null}
        </div>
        <div className="card stat">
          <span className="stat-label">Resultado do mês</span>
          <span className={`stat-value ${s.result < 0 ? "amount-out" : ""}`} data-testid="sum-result">
            {formatBRL(s.result)}
          </span>
        </div>
        <div className="card stat">
          <span className="stat-label">Saldo em contas (hoje)</span>
          <span className={`stat-value ${totalBalance < 0 ? "amount-out" : ""}`} data-testid="sum-balance">
            {formatBRL(totalBalance)}
          </span>
        </div>
      </div>

      <div className="dash-grid">
        <section className="card stack" aria-label="Contas">
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>
              Contas
            </h2>
            <Link href="/financas/contas" className="muted">
              Gerenciar
            </Link>
          </div>
          {balances.length === 0 ? <p className="muted">Nenhuma conta.</p> : null}
          <ul className="list">
            {balances.map(({ a, value }) => (
              <li key={a.id} className="list-item">
                <span className="list-item-main list-item-title">{a.name}</span>
                <span className={`amount ${value < 0 ? "amount-out" : ""}`}>{formatBRL(value)}</span>
              </li>
            ))}
            {cards.map(({ c, owed }) => (
              <li key={c.id} className="list-item">
                <span className="list-item-main">
                  <span className="list-item-title">{c.name}</span>
                  <span className="list-item-meta">cartão · em aberto</span>
                </span>
                <span className="amount">{formatBRL(owed)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card stack" aria-label="Despesas por categoria">
          <h2 className="card-title" style={{ margin: 0 }}>
            Para onde foi o dinheiro
          </h2>
          {cats.length === 0 ? <p className="muted">Nenhuma despesa neste mês.</p> : null}
          {cats.slice(0, 8).map((c) => {
            const cat = catById.get(c.categoryId);
            const pct = percentOf(c.total, s.expense);
            return (
              <div key={c.categoryId} className="bar-row">
                <span>{cat?.name ?? "Sem categoria"}</span>
                <span className="amount">
                  {formatBRL(c.total)} <span className="muted">· {pct}%</span>
                </span>
                <span className="progress" aria-hidden="true">
                  <span style={{ width: `${pct}%`, background: cat?.color }} />
                </span>
              </div>
            );
          })}
        </section>

        <section className="card stack" aria-label="Orçamentos">
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>
              Orçamentos
            </h2>
            <Link href={`/financas/orcamentos?mes=${month.slice(0, 7)}`} className="muted">
              Ver todos
            </Link>
          </div>
          {budgets.length === 0 ? <p className="muted">Nenhum orçamento definido para este mês.</p> : null}
          {budgets.map((b) => {
            const used = spentByCat[b.categoryId] ?? 0;
            const pct = percentOf(used, b.amount);
            return (
              <div key={b.id} className="bar-row">
                <span>{catById.get(b.categoryId)?.name}</span>
                <span className={`amount ${used > b.amount ? "amount-out" : ""}`}>{pct}%</span>
                <span className={`progress ${used > b.amount ? "progress-over" : ""}`} aria-hidden="true">
                  <span style={{ width: `${Math.min(100, pct)}%` }} />
                </span>
              </div>
            );
          })}
        </section>

        <section className="card stack" aria-label="Últimos 6 meses">
          <h2 className="card-title" style={{ margin: 0 }}>
            Últimos 6 meses
          </h2>
          <div className="month-bars" role="img" aria-label={months.map((x) => `${formatMonthYear(x.m)}: receitas ${formatBRL(x.income)}, despesas ${formatBRL(x.expense)}`).join("; ")}>
            {months.map((x) => (
              <div key={x.m} className="month-bars-col">
                <div className="month-bars-pair">
                  <span style={{ height: `${(x.income / maxBar) * 100}%`, background: "var(--c-success)" }} />
                  <span style={{ height: `${(x.expense / maxBar) * 100}%`, background: "var(--c-danger)" }} />
                </div>
                <span>{formatMonthYear(x.m).slice(0, 3)}</span>
              </div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: "0.8rem", margin: 0 }}>
            <span style={{ color: "var(--c-success)" }}>■</span> receitas · <span style={{ color: "var(--c-danger)" }}>■</span> despesas
          </p>
        </section>
      </div>
    </>
  );
}
