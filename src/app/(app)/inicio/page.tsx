import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shell/page-header";
import { dataContext } from "@/lib/data/server";
import { addDays, formatLongDate, greeting, todayIn } from "@/lib/dates";
import { getCalendarPrefs } from "@/features/planner/categories";
import { listOpenTasksUntil } from "@/features/tasks/repo";
import { listHabits } from "@/features/habits/repo";
import { isDoneOn, isScheduledOn, doneInWeek } from "@/features/habits/logic";
import { listGoals } from "@/features/goals/repo";
import { goalProgress } from "@/features/goals/logic";
import { listRecentNotes } from "@/features/notes/repo";
import { displayTitle } from "@/features/notes/logic";
import { listEventsForRange } from "@/features/agenda/repo";
import { expandAll, occurrencesOn } from "@/features/agenda/logic";
import { TodayChecklist } from "@/features/dashboard/today-checklist";

export const metadata: Metadata = { title: "Início" };

export default async function HomePage() {
  const { db, user } = await dataContext();
  const { timezone: tz, weekStartsOn } = await getCalendarPrefs(db, user.id);
  const today = todayIn(tz);
  const weekAhead = addDays(today, 7);

  const [tasks, habits, goals, notes, events] = await Promise.all([
    listOpenTasksUntil(db, user.id, today),
    listHabits(db, user.id, "ativos", addDays(today, -7), today),
    listGoals(db, user.id, "ativas"),
    listRecentNotes(db, user.id),
    listEventsForRange(db, user.id, today, weekAhead, tz),
  ]);

  const occ = expandAll(events, today, weekAhead, tz);
  const todayEvents = occurrencesOn(occ, today);
  const upcoming = occ.filter((o) => o.startDate > today).slice(0, 4);
  const todayTasks = tasks
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
    .map((t) => ({ id: t.id, title: t.title, dueDate: t.dueDate, done: false }));
  const todayHabits = habits
    .filter((h) => !h.pausedAt && isScheduledOn(h, today) && !(h.frequency === "weekly" && !isDoneOn(h, today) && doneInWeek(h, today, weekStartsOn) >= (h.timesPerWeek ?? 1)))
    .map((h) => ({ id: h.id, title: h.title, done: isDoneOn(h, today), quantity: h.tracking === "quantity" }));
  const name = user.displayName?.split(" ")[0];

  return (
    <div className="page">
      <PageHeader eyebrow={formatLongDate(today)} title={`${greeting(new Date(), tz)}${name ? `, ${name}` : ""}`} />

      <div className="dash-grid">
        <section className="card stack" aria-label="Hoje">
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>
              Hoje
            </h2>
            <Link href="/agenda?visao=dia" className="muted">
              Agenda
            </Link>
          </div>
          {todayEvents.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Nenhum compromisso hoje.
            </p>
          ) : (
            <ul className="list">
              {todayEvents.map((o) => (
                <li key={o.key} className="list-item" data-testid="today-event">
                  <span className="amount" style={{ minWidth: "3.2rem", fontWeight: 600 }}>
                    {o.allDay ? "dia" : o.startDate === today ? o.startTime : "…"}
                  </span>
                  <span className="list-item-main list-item-title">{o.title}</span>
                </li>
              ))}
            </ul>
          )}
          <TodayChecklist tasks={todayTasks} habits={todayHabits} today={today} />
        </section>

        <section className="card stack" aria-label="Próximos dias">
          <h2 className="card-title" style={{ margin: 0 }}>
            Próximos dias
          </h2>
          {upcoming.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Nada marcado para a próxima semana.
            </p>
          ) : (
            <ul className="list">
              {upcoming.map((o) => (
                <li key={o.key} className="list-item">
                  <span className="list-item-main">
                    <span className="list-item-title">{o.title}</span>
                    <span className="list-item-meta">
                      {formatLongDate(o.startDate)}
                      {o.allDay ? "" : ` · ${o.startTime}`}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card stack" aria-label="Metas">
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>
              Metas
            </h2>
            <Link href="/metas" className="muted">
              Ver todas
            </Link>
          </div>
          {goals.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Nenhuma meta em andamento.
            </p>
          ) : (
            goals.slice(0, 3).map((g) => {
              const pct = goalProgress(g);
              return (
                <div key={g.id} className="bar-row">
                  <span>{g.title}</span>
                  <span className="amount">{pct}%</span>
                  <span className="progress" aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                </div>
              );
            })
          )}
        </section>

        <section className="card stack" aria-label="Anotações recentes">
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>
              Anotações
            </h2>
            <Link href="/anotacoes/nova" className="muted">
              Nova
            </Link>
          </div>
          {notes.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Nenhuma anotação ainda.
            </p>
          ) : (
            <ul className="list">
              {notes.slice(0, 4).map((n) => (
                <li key={n.id} className="list-item">
                  <Link href={`/anotacoes/${n.id}`} className="list-item-main list-item-title" style={{ color: "inherit" }}>
                    {displayTitle(n)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
