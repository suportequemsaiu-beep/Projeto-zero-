import type { Metadata } from "next";
import { dataContext } from "@/lib/data/server";
import { financeBase } from "@/features/finance/server";
import { listAllTxLite } from "@/features/finance/repo";
import { accountBalance, cardOutstanding } from "@/features/finance/logic";
import { AccountsManager } from "@/features/finance/components/accounts-manager";

export const metadata: Metadata = { title: "Contas e cartões" };

export default async function AccountsPage() {
  const { db, user } = await dataContext();
  const [{ refs }, all] = await Promise.all([financeBase(db, user.id), listAllTxLite(db, user.id)]);
  const balances = Object.fromEntries(refs.accounts.map((a) => [a.id, accountBalance(a.openingBalance, all, a.id)]));
  const projected = Object.fromEntries(refs.accounts.map((a) => [a.id, accountBalance(a.openingBalance, all, a.id, { includePending: true })]));
  const outstanding = Object.fromEntries(refs.cards.map((c) => [c.id, cardOutstanding(all, c.id)]));
  return <AccountsManager accounts={refs.accounts} cards={refs.cards} balances={balances} projected={projected} outstanding={outstanding} />;
}
