import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { dataContext } from "@/lib/data/server";
import { addDays, compareDates, isDateOnly, startOfWeek, todayIn } from "@/lib/dates";
import { getUserTimezone, listPlannerCategories } from "@/features/planner/categories";
import { listHabits } from "@/features/habits/repo";
import { HabitsBoard } from "@/features/habits/components/habits-board";

export const metadata: Metadata = { title: "Hábitos" };

/** Histórico carregado para calcular sequências (≈ 1 ano). */
const HISTORY_DAYS = 371;

export default async function HabitsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const view = sp.visao === "arquivados" ? "arquivados" : "ativos";
  const { db, user } = await dataContext();
  const today = todayIn(await getUserTimezone(db, user.id));
  const currentWeek = startOfWeek(today);
  const requested = typeof sp.semana === "string" && isDateOnly(sp.semana) ? startOfWeek(sp.semana) : currentWeek;
  const weekStart = compareDates(requested, currentWeek) > 0 ? currentWeek : requested;
  const from = compareDates(weekStart, addDays(today, -HISTORY_DAYS)) < 0 ? weekStart : addDays(today, -HISTORY_DAYS);
  const [habits, categories] = await Promise.all([listHabits(db, user.id, view, from, addDays(weekStart, 6)), listPlannerCategories(db, user.id, "habit")]);
  return (
    <div className="page">
      <PageHeader eyebrow="Rotina" title="Hábitos" description="Toque no dia para marcar. Dias passados podem ser corrigidos." />
      <HabitsBoard habits={habits} categories={categories} view={view} weekStart={weekStart} today={today} />
    </div>
  );
}
