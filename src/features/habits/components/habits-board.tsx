"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { IconArchive, IconChevronLeft, IconChevronRight, IconHabit, IconPause, IconPlay, IconPlus, IconRestore, IconTrash } from "@/components/icons";
import { addDays, compareDates, formatShortDate, startOfWeek, weekday, WEEKDAYS_LETTER, WEEKDAYS_SHORT, type DateOnly } from "@/lib/dates";
import type { PlannerCategory } from "@/features/planner/categories";
import { deleteHabitAction, setHabitEntryAction, setHabitFlagAction } from "../actions";
import { currentStreak, doneInWeek, frequencyText, isScheduledOn, isValueDone } from "../logic";
import type { Habit, HabitView } from "../types";
import { HabitForm } from "./habit-form";

type Change = { habitId: string; date: DateOnly; value: number };

export function HabitsBoard({
  habits,
  categories,
  view,
  weekStart,
  today,
}: {
  habits: Habit[];
  categories: PlannerCategory[];
  view: HabitView;
  weekStart: DateOnly;
  today: DateOnly;
}) {
  const toast = useToast();
  const [saving, start] = useTransition();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<{ habit: Habit; date: DateOnly } | null>(null);
  const [list, apply] = useOptimistic(habits, (state, c: Change) =>
    state.map((h) => (h.id === c.habitId ? { ...h, entries: { ...h.entries, [c.date]: c.value } } : h)),
  );
  const editing = list.find((h) => h.id === editingId) ?? null;
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const prevWeek = addDays(weekStart, -7);
  const nextWeek = addDays(weekStart, 7);
  const canGoNext = compareDates(nextWeek, today) <= 0;

  // Gravações em fila: toques rápidos no mesmo dia chegam ao servidor na ordem certa.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const inFlight = useRef(0);
  useEffect(() => {
    // Avisa antes de fechar/recarregar com registros ainda não gravados.
    const guard = (e: BeforeUnloadEvent) => {
      if (inFlight.current > 0) e.preventDefault();
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  function save(habit: Habit, date: DateOnly, value: number) {
    start(async () => {
      apply({ habitId: habit.id, date, value });
      inFlight.current++;
      const run = queue.current.then(() => setHabitEntryAction(habit.id, date, value));
      queue.current = run.catch(() => undefined);
      const r = await run.finally(() => inFlight.current--);
      if (!r.ok) toast.show(r.message ?? "Não foi possível salvar.", { tone: "error" });
    });
  }

  function tapDay(habit: Habit, date: DateOnly) {
    if (habit.tracking === "quantity") return setQuantity({ habit, date });
    save(habit, date, isValueDone(habit, habit.entries[date]) ? 0 : 1);
  }

  function flag(h: Habit, f: "pause" | "archive", on: boolean) {
    start(async () => {
      const r = await setHabitFlagAction(h.id, f, on);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
      if (r.ok && f === "archive") setEditingId(null);
    });
  }

  function remove(h: Habit) {
    if (!window.confirm(`Excluir o hábito “${h.title}” e todo o histórico? Essa ação não pode ser desfeita. Para guardar o histórico, arquive.`)) return;
    start(async () => {
      const r = await deleteHabitAction(h.id);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
      if (r.ok) setEditingId(null);
    });
  }

  return (
    <>
      <div className="row-between">
        <div className="segmented" role="group" aria-label="Visão">
          <Link className="segmented-link" aria-current={view === "ativos" ? "page" : undefined} href="/habitos">
            Ativos
          </Link>
          <Link className="segmented-link" aria-current={view === "arquivados" ? "page" : undefined} href="/habitos?visao=arquivados">
            Arquivados
          </Link>
        </div>
        {view === "ativos" ? (
          <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
            <IconPlus width={18} height={18} /> Novo hábito
          </button>
        ) : null}
      </div>

      {view === "ativos" && list.length > 0 ? (
        <div className="row-between">
          <Link className="icon-btn" href={`/habitos?semana=${prevWeek}`} aria-label="Semana anterior">
            <IconChevronLeft />
          </Link>
          <span className="muted" aria-live="polite">
            {formatShortDate(weekStart)} – {formatShortDate(addDays(weekStart, 6))}
          </span>
          {canGoNext ? (
            <Link className="icon-btn" href={nextWeek === startOfWeek(today) ? "/habitos" : `/habitos?semana=${nextWeek}`} aria-label="Próxima semana">
              <IconChevronRight />
            </Link>
          ) : (
            <span className="icon-btn" aria-hidden="true" style={{ opacity: 0.3 }}>
              <IconChevronRight />
            </span>
          )}
        </div>
      ) : null}

      {list.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<IconHabit />}
            title={view === "ativos" ? "Nenhum hábito ainda" : "Nenhum hábito arquivado"}
            action={
              view === "ativos" ? (
                <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
                  Criar primeiro hábito
                </button>
              ) : null
            }
          >
            {view === "ativos" ? "Comece pequeno: um hábito por vez, com a frequência que for realista." : null}
          </EmptyState>
        </div>
      ) : (
        <div className="stack" data-testid="habit-list" aria-busy={saving}>
          {list.map((h) => {
            const streak = currentStreak(h, today);
            const paused = Boolean(h.pausedAt);
            return (
              <article key={h.id} className="card card-compact habit-card" data-testid="habit-card" aria-label={h.title} data-paused={paused || undefined}>
                <div className="row-between" style={{ flexWrap: "nowrap" }}>
                  <button type="button" className="link-btn" onClick={() => setEditingId(h.id)} style={{ textAlign: "left" }}>
                    <span className="list-item-title">{h.title}</span>
                    <span className="list-item-meta">
                      {frequencyText(h, WEEKDAYS_SHORT)}
                      {h.tracking === "quantity" ? ` · meta ${h.target} ${h.unit ?? ""}` : ""}
                      {paused ? " · pausado" : ""}
                    </span>
                  </button>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <strong data-testid="habit-streak">{streak.count}</strong>
                    <span className="muted" style={{ fontSize: "0.78rem", display: "block" }}>
                      {streak.unit === "dias" ? (streak.count === 1 ? "dia seguido" : "dias seguidos") : streak.count === 1 ? "semana" : "semanas"}
                    </span>
                  </div>
                </div>
                {view === "ativos" ? (
                  <div className="habit-week" role="group" aria-label={`Registros de ${h.title}`}>
                    {days.map((d) => {
                      const future = compareDates(d, today) > 0;
                      const scheduled = isScheduledOn(h, d);
                      const value = h.entries[d];
                      const done = isValueDone(h, value);
                      const partial = !done && (value ?? 0) > 0;
                      return (
                        <button
                          key={d}
                          type="button"
                          className="habit-day"
                          data-done={done || undefined}
                          data-partial={partial || undefined}
                          data-off={!scheduled || undefined}
                          data-today={d === today || undefined}
                          disabled={future || paused}
                          aria-pressed={h.tracking === "check" ? done : undefined}
                          aria-label={`${h.title}, ${WEEKDAYS_SHORT[weekday(d)]} ${formatShortDate(d)}${done ? ", feito" : partial ? `, ${value} de ${h.target}` : ""}`}
                          onClick={() => tapDay(h, d)}
                        >
                          <span className="habit-day-letter">{WEEKDAYS_LETTER[weekday(d)]}</span>
                          <span className="habit-day-mark">{h.tracking === "quantity" && value ? value : done ? "✓" : d.slice(8)}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
                {view === "ativos" && h.frequency === "weekly" ? (
                  <p className="muted" style={{ fontSize: "0.82rem", margin: 0 }}>
                    {doneInWeek(h, weekStart)} de {h.timesPerWeek} nesta semana
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      <Sheet open={creating} onClose={() => setCreating(false)} title="Novo hábito">
        <HabitForm categories={categories} onDone={() => setCreating(false)} />
      </Sheet>

      <Sheet open={Boolean(editing)} onClose={() => setEditingId(null)} title="Editar hábito">
        {editing ? (
          <div className="stack" style={{ ["--gap" as string]: "1.5rem" }}>
            <HabitForm key={editing.id} habit={editing} categories={categories} onDone={() => setEditingId(null)} />
            <div className="row" style={{ borderTop: "1px solid var(--c-line)", paddingTop: "1rem" }}>
              {editing.archivedAt ? (
                <button type="button" className="btn" onClick={() => flag(editing, "archive", false)}>
                  <IconRestore width={18} height={18} /> Restaurar
                </button>
              ) : (
                <>
                  <button type="button" className="btn" onClick={() => flag(editing, "pause", !editing.pausedAt)}>
                    {editing.pausedAt ? <IconPlay width={18} height={18} /> : <IconPause width={18} height={18} />}
                    {editing.pausedAt ? "Retomar" : "Pausar"}
                  </button>
                  <button type="button" className="btn" onClick={() => flag(editing, "archive", true)}>
                    <IconArchive width={18} height={18} /> Arquivar
                  </button>
                </>
              )}
              <button type="button" className="btn btn-danger" onClick={() => remove(editing)}>
                <IconTrash width={18} height={18} /> Excluir
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>

      <Sheet open={Boolean(quantity)} onClose={() => setQuantity(null)} title={quantity ? `${quantity.habit.title} — ${formatShortDate(quantity.date, today)}` : ""}>
        {quantity ? (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const raw = String(new FormData(e.currentTarget).get("value") ?? "").replace(",", ".");
              const n = raw === "" ? 0 : Number(raw);
              if (!Number.isFinite(n) || n < 0 || n > 99999) return toast.show("Valor inválido.", { tone: "error" });
              save(quantity.habit, quantity.date, Math.round(n * 100) / 100);
              setQuantity(null);
            }}
          >
            <label className="field">
              <span className="field-label">
                Quantidade ({quantity.habit.unit || "unidades"}) — meta {quantity.habit.target}
              </span>
              <input className="input" name="value" inputMode="decimal" autoFocus defaultValue={quantity.habit.entries[quantity.date] ?? ""} />
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setQuantity(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Salvar
              </button>
            </div>
          </form>
        ) : null}
      </Sheet>
    </>
  );
}
