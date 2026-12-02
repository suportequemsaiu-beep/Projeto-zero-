"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { useSerialQueue } from "@/components/data/use-serial-queue";
import { IconCalendar, IconChevronLeft, IconChevronRight, IconPlus, IconRepeat, IconTrash } from "@/components/icons";
import {
  addDays,
  addMonths,
  formatLongDate,
  formatMonthYear,
  monthGrid,
  startOfWeek,
  weekday,
  weekdayOrder,
  WEEKDAYS_SHORT,
  type DateOnly,
  type WeekStart,
} from "@/lib/dates";
import type { PlannerCategory } from "@/features/planner/categories";
import type { Task } from "@/features/tasks/types";
import { setTaskStatusAction } from "@/features/tasks/actions";
import { deleteEventAction } from "../actions";
import { occurrencesOn, overlappingKeys } from "../logic";
import type { AgendaView as View, CalendarEvent, Occurrence } from "../types";
import { EventForm } from "./event-form";

const VIEWS: { id: View; label: string }[] = [
  { id: "mes", label: "Mês" },
  { id: "semana", label: "Semana" },
  { id: "dia", label: "Dia" },
];

const href = (view: View, date: DateOnly) => `/agenda?visao=${view}&data=${date}`;

export function AgendaView({
  view,
  date,
  today,
  tz,
  weekStartsOn,
  occurrences,
  events,
  tasks,
  categories,
}: {
  view: View;
  date: DateOnly;
  today: DateOnly;
  tz: string;
  weekStartsOn: WeekStart;
  occurrences: Occurrence[];
  events: CalendarEvent[];
  tasks: Task[];
  categories: PlannerCategory[];
}) {
  const toast = useToast();
  const enqueue = useSerialQueue();
  const [, start] = useTransition();
  const [creatingOn, setCreatingOn] = useState<DateOnly | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [taskList, applyTask] = useOptimistic(tasks, (list, c: { id: string; done: boolean }) =>
    list.map((t) => (t.id === c.id ? { ...t, status: c.done ? ("completed" as const) : ("todo" as const) } : t)),
  );
  const editing = events.find((e) => e.id === editingId) ?? null;
  const catColor = useMemo(() => new Map(categories.map((c) => [c.id, c.color])), [categories]);
  const conflicts = useMemo(() => overlappingKeys(occurrences), [occurrences]);

  const step = view === "mes" ? (n: number) => addMonths(date, n) : view === "semana" ? (n: number) => addDays(date, 7 * n) : (n: number) => addDays(date, n);
  const title =
    view === "mes"
      ? formatMonthYear(date)
      : view === "semana"
        ? `Semana de ${formatLongDate(startOfWeek(date, weekStartsOn)).split(", ")[1]}`
        : formatLongDate(date, date.slice(0, 4) !== today.slice(0, 4));

  function toggleTask(t: Task, done: boolean) {
    start(async () => {
      applyTask({ id: t.id, done });
      const r = await enqueue(() => setTaskStatusAction(t.id, done ? "completed" : "todo"));
      if (!r.ok) toast.show(r.message ?? "Não foi possível salvar.", { tone: "error" });
    });
  }

  function remove(ev: CalendarEvent) {
    const extra = ev.recurrence !== "none" ? " Todas as repetições serão removidas." : "";
    if (!window.confirm(`Excluir o evento “${ev.title}”?${extra}`)) return;
    start(async () => {
      const r = await deleteEventAction(ev.id);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
      if (r.ok) setEditingId(null);
    });
  }

  const dayList = (d: DateOnly, showHeading: boolean) => {
    const occ = occurrencesOn(occurrences, d);
    const dayTasks = taskList.filter((t) => t.dueDate === d);
    if (!showHeading && !occ.length && !dayTasks.length)
      return (
        <div className="card">
          <div className="empty">
            <div className="empty-art">
              <IconCalendar />
            </div>
            <p className="empty-title">Dia livre</p>
            <button type="button" className="btn btn-primary" onClick={() => setCreatingOn(d)}>
              Adicionar evento
            </button>
          </div>
        </div>
      );
    return (
      <section key={d} className="card card-compact agenda-day" aria-label={formatLongDate(d)} data-today={d === today || undefined}>
        {showHeading ? (
          <div className="row-between">
            <Link href={href("dia", d)} className="agenda-day-heading">
              <span className="eyebrow">{WEEKDAYS_SHORT[weekday(d)]}</span> {Number(d.slice(8))}
              {d === today ? <span className="chip chip-accent">hoje</span> : null}
            </Link>
            <button type="button" className="icon-btn" aria-label={`Novo evento em ${formatLongDate(d)}`} onClick={() => setCreatingOn(d)}>
              <IconPlus />
            </button>
          </div>
        ) : null}
        {!occ.length && !dayTasks.length ? <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>Nada marcado.</p> : null}
        <ul className="list">
          {occ.map((o) => (
            <li key={o.key} className="list-item" data-testid="agenda-event">
              <span className="agenda-bar" style={{ background: (o.categoryId && catColor.get(o.categoryId)) || "var(--c-accent)" }} aria-hidden="true" />
              <button type="button" className="link-btn list-item-main" onClick={() => setEditingId(o.eventId)} style={{ textAlign: "left" }}>
                <span className="list-item-title">{o.title}</span>
                <span className="list-item-meta">
                  {o.allDay ? "Dia inteiro" : o.startDate !== o.endDate ? `${o.startDate === d ? o.startTime : "…"} – ${o.endDate === d ? o.endTime : "…"}` : `${o.startTime} – ${o.endTime}`}
                  {o.recurring ? (
                    <>
                      {" "}
                      · <IconRepeat width={12} height={12} aria-label="Repete" />
                    </>
                  ) : null}
                  {conflicts.has(o.key) ? <span className="chip chip-warning" style={{ marginLeft: "0.4rem" }}>conflito de horário</span> : null}
                </span>
              </button>
            </li>
          ))}
          {dayTasks.map((t) => (
            <li key={t.id} className={`list-item ${t.status === "completed" ? "is-done" : ""}`} data-testid="agenda-task">
              <input
                type="checkbox"
                checked={t.status === "completed"}
                onChange={(e) => toggleTask(t, e.currentTarget.checked)}
                aria-label={t.status === "completed" ? `Reabrir “${t.title}”` : `Concluir “${t.title}”`}
                style={{ width: 20, height: 20, accentColor: "var(--c-accent)" }}
              />
              <Link href="/tarefas" className="list-item-main" style={{ color: "inherit", textDecoration: "none" }}>
                <span className="list-item-title">{t.title}</span>
                <span className="list-item-meta">Tarefa</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );
  };

  return (
    <>
      <div className="row-between">
        <div className="segmented" role="group" aria-label="Visão">
          {VIEWS.map((v) => (
            <Link key={v.id} href={href(v.id, date)} aria-current={view === v.id ? "page" : undefined}>
              {v.label}
            </Link>
          ))}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreatingOn(view === "dia" ? date : date === today || view === "mes" ? today : date)}>
          <IconPlus width={18} height={18} /> Novo evento
        </button>
      </div>

      <div className="row-between agenda-nav">
        <Link className="icon-btn" href={href(view, step(-1))} aria-label="Anterior">
          <IconChevronLeft />
        </Link>
        <div style={{ textAlign: "center" }}>
          <h2 className="agenda-title">{title}</h2>
          {date !== today ? (
            <Link href={href(view, today)} className="muted" style={{ fontSize: "0.85rem" }}>
              Voltar para hoje
            </Link>
          ) : null}
        </div>
        <Link className="icon-btn" href={href(view, step(1))} aria-label="Próximo">
          <IconChevronRight />
        </Link>
      </div>

      {view === "mes" ? (
        <div className="card card-compact">
          <div className="month-grid" role="grid" aria-label={formatMonthYear(date)}>
            <div role="row" className="month-row month-head">
              {weekdayOrder(weekStartsOn).map((i) => (
                <span key={i} role="columnheader">
                  {WEEKDAYS_SHORT[i]}
                </span>
              ))}
            </div>
            {monthGrid(date, weekStartsOn).map((week) => (
              <div role="row" className="month-row" key={week[0]}>
                {week.map((d) => {
                  const occ = occurrencesOn(occurrences, d);
                  const nTasks = taskList.filter((t) => t.dueDate === d && t.status !== "completed").length;
                  const outside = d.slice(0, 7) !== date.slice(0, 7);
                  const count = occ.length + nTasks;
                  return (
                    <Link
                      key={d}
                      role="gridcell"
                      href={href("dia", d)}
                      className="month-cell"
                      data-outside={outside || undefined}
                      data-today={d === today || undefined}
                      aria-label={`${formatLongDate(d)}${count ? `, ${count} ${count === 1 ? "item" : "itens"}` : ""}`}
                    >
                      <span className="month-day">{Number(d.slice(8))}</span>
                      <span className="month-items">
                        {occ.slice(0, 3).map((o) => (
                          <span key={o.key} className="month-item" style={{ ["--dot" as string]: (o.categoryId && catColor.get(o.categoryId)) || "var(--c-accent)" }}>
                            {o.title}
                          </span>
                        ))}
                        {count > 3 ? <span className="month-more">+{count - 3}</span> : nTasks ? <span className="month-more">{nTasks} tarefa{nTasks > 1 ? "s" : ""}</span> : null}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : view === "semana" ? (
        <div className="week-list">{Array.from({ length: 7 }, (_, i) => dayList(addDays(startOfWeek(date, weekStartsOn), i), true))}</div>
      ) : (
        dayList(date, false)
      )}

      <Sheet open={Boolean(creatingOn)} onClose={() => setCreatingOn(null)} title="Novo evento">
        {creatingOn ? <EventForm key={creatingOn} categories={categories} defaultDate={creatingOn} tz={tz} onDone={() => setCreatingOn(null)} /> : null}
      </Sheet>
      <Sheet open={Boolean(editing)} onClose={() => setEditingId(null)} title="Editar evento">
        {editing ? (
          <div className="stack" style={{ ["--gap" as string]: "1.5rem" }}>
            <EventForm key={editing.id} event={editing} categories={categories} defaultDate={date} tz={tz} onDone={() => setEditingId(null)} />
            <div className="row" style={{ borderTop: "1px solid var(--c-line)", paddingTop: "1rem" }}>
              <button type="button" className="btn btn-danger" onClick={() => remove(editing)}>
                <IconTrash width={18} height={18} /> Excluir evento
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </>
  );
}
