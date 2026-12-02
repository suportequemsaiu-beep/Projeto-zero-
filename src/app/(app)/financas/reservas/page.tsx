import type { Metadata } from "next";
import { dataContext } from "@/lib/data/server";
import { todayIn } from "@/lib/dates";
import { getUserTimezone } from "@/features/planner/categories";
import { listSavingsGoals } from "@/features/finance/repo";
import { SavingsManager } from "@/features/finance/components/savings-manager";

export const metadata: Metadata = { title: "Reservas" };

export default async function SavingsPage() {
  const { db, user } = await dataContext();
  const [goals, tz] = await Promise.all([listSavingsGoals(db, user.id), getUserTimezone(db, user.id)]);
  return <SavingsManager goals={goals} today={todayIn(tz)} />;
}
