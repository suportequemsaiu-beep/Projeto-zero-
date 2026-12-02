import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { dataContext } from "@/lib/data/server";
import { todayIn } from "@/lib/dates";
import { getUserTimezone, listPlannerCategories } from "@/features/planner/categories";
import { listGoals } from "@/features/goals/repo";
import { GoalsBoard } from "@/features/goals/components/goals-board";
import type { GoalView } from "@/features/goals/types";

export const metadata: Metadata = { title: "Metas" };

export default async function GoalsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const view: GoalView = sp.visao === "concluidas" || sp.visao === "arquivadas" ? sp.visao : "ativas";
  const { db, user } = await dataContext();
  const [goals, categories, tz] = await Promise.all([listGoals(db, user.id, view), listPlannerCategories(db, user.id, "goal"), getUserTimezone(db, user.id)]);
  return (
    <div className="page">
      <PageHeader eyebrow="Direção" title="Metas" description="Onde você quer chegar — e os passos até lá." />
      <GoalsBoard goals={goals} categories={categories} view={view} today={todayIn(tz)} />
    </div>
  );
}
