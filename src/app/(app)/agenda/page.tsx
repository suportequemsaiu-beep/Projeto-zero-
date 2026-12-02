import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { dataContext } from "@/lib/data/server";
import { addDays, isDateOnly, monthGrid, startOfWeek, todayIn } from "@/lib/dates";
import { getCalendarPrefs, listPlannerCategories } from "@/features/planner/categories";
import { listTasksDueBetween } from "@/features/tasks/repo";
import { listEventsForRange } from "@/features/agenda/repo";
import { expandAll } from "@/features/agenda/logic";
import { AgendaView } from "@/features/agenda/components/agenda-view";
import type { AgendaView as View } from "@/features/agenda/types";

export const metadata: Metadata = { title: "Agenda" };

export default async function AgendaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const view: View = sp.visao === "semana" || sp.visao === "dia" ? sp.visao : "mes";
  const { db, user } = await dataContext();
  const { timezone: tz, weekStartsOn } = await getCalendarPrefs(db, user.id);
  const today = todayIn(tz);
  const date = typeof sp.data === "string" && isDateOnly(sp.data) && sp.data >= "1900-01-01" && sp.data <= "2199-12-31" ? sp.data : today;

  let from = date;
  let to = date;
  if (view === "mes") {
    const grid = monthGrid(date, weekStartsOn);
    from = grid[0][0];
    to = grid[grid.length - 1][6];
  } else if (view === "semana") {
    from = startOfWeek(date, weekStartsOn);
    to = addDays(from, 6);
  }

  const [events, tasks, categories] = await Promise.all([
    listEventsForRange(db, user.id, from, to, tz),
    listTasksDueBetween(db, user.id, from, to),
    listPlannerCategories(db, user.id, "calendar"),
  ]);
  const occurrences = expandAll(events, from, to, tz);

  return (
    <div className="page">
      <PageHeader eyebrow="Tempo" title="Agenda" />
      <AgendaView view={view} date={date} today={today} tz={tz} weekStartsOn={weekStartsOn} occurrences={occurrences} events={events} tasks={tasks} categories={categories} />
    </div>
  );
}
