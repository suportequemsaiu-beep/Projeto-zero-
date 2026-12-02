import "server-only";
import type { Db } from "@/lib/data/server";
import { compareDates, isDateOnly, todayIn, type DateOnly } from "@/lib/dates";
import { getUserTimezone } from "@/features/planner/categories";
import { listAccounts, listCards, listFinanceCategories } from "./repo";
import type { FinanceRefs } from "./components/transaction-form";

export type SP = Record<string, string | string[] | undefined>;

/** ?mes=YYYY-MM → primeiro dia do mês (padrão: mês atual). */
export function parseMonth(sp: SP, today: DateOnly): DateOnly {
  const m = typeof sp.mes === "string" ? sp.mes : "";
  const candidate = `${m}-01`;
  if (/^\d{4}-\d{2}$/.test(m) && isDateOnly(candidate) && compareDates(candidate, "1900-01-01") >= 0 && compareDates(candidate, "2199-12-01") <= 0) return candidate;
  return `${today.slice(0, 7)}-01`;
}

export async function financeBase(db: Db, userId: string): Promise<{ refs: FinanceRefs; today: DateOnly }> {
  const [accounts, cards, categories, tz] = await Promise.all([listAccounts(db, userId), listCards(db, userId), listFinanceCategories(db, userId), getUserTimezone(db, userId)]);
  return { refs: { accounts, cards, categories }, today: todayIn(tz) };
}
