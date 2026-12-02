import type { Metadata } from "next";
import { dataContext } from "@/lib/data/server";
import { endOfMonth } from "@/lib/dates";
import { financeBase, parseMonth, type SP } from "@/features/finance/server";
import { listBudgets, listTransactions } from "@/features/finance/repo";
import { expensesByCategory } from "@/features/finance/logic";
import { MonthSwitcher } from "@/features/finance/components/month-switcher";
import { BudgetsManager } from "@/features/finance/components/budgets-manager";

export const metadata: Metadata = { title: "Orçamentos" };

export default async function BudgetsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { db, user } = await dataContext();
  const { refs, today } = await financeBase(db, user.id);
  const month = parseMonth(sp, today);
  const [budgets, txs] = await Promise.all([listBudgets(db, user.id, month), listTransactions(db, user.id, { from: month, to: endOfMonth(month), kind: "expense" })]);
  const spent = Object.fromEntries(expensesByCategory(txs).map((c) => [c.categoryId, c.total]));
  return (
    <>
      <MonthSwitcher month={month} basePath="/financas/orcamentos" />
      <BudgetsManager key={month} month={month} budgets={budgets} categories={refs.categories} spent={spent} />
    </>
  );
}
