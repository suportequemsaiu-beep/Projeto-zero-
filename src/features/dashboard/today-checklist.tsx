"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";
import { useSerialQueue } from "@/components/data/use-serial-queue";
import { formatShortDate, type DateOnly } from "@/lib/dates";
import { setTaskStatusAction } from "@/features/tasks/actions";
import { setHabitEntryAction } from "@/features/habits/actions";

export interface TodayTask {
  id: string;
  title: string;
  dueDate: DateOnly | null;
  dueTime: string | null;
  done: boolean;
}
export interface TodayHabit {
  id: string;
  title: string;
  done: boolean;
  quantity: boolean;
}

/** Tarefas de hoje/atrasadas e hábitos previstos hoje, marcáveis direto do painel. */
export function TodayChecklist({ tasks, habits, today }: { tasks: TodayTask[]; habits: TodayHabit[]; today: DateOnly }) {
  const toast = useToast();
  const enqueue = useSerialQueue();
  const [, start] = useTransition();
  const [taskList, applyTask] = useOptimistic(tasks, (l, c: { id: string; done: boolean }) => l.map((t) => (t.id === c.id ? { ...t, done: c.done } : t)));
  const [habitList, applyHabit] = useOptimistic(habits, (l, c: { id: string; done: boolean }) => l.map((h) => (h.id === c.id ? { ...h, done: c.done } : h)));

  const fail = (r: { ok: boolean; message?: string }) => !r.ok && toast.show(r.message ?? "Não foi possível salvar.", { tone: "error" });

  return (
    <div className="stack" style={{ ["--gap" as string]: "1rem" }}>
      <div>
        <h3 className="eyebrow" style={{ margin: "0 0 0.25rem" }}>
          Tarefas
        </h3>
        {taskList.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Nada para hoje. <Link href="/tarefas">Ver todas</Link>
          </p>
        ) : (
          <ul className="list">
            {taskList.map((t) => {
              const late = t.dueDate !== null && t.dueDate < today;
              return (
                <li key={t.id} className={`list-item ${t.done ? "is-done" : ""}`} data-testid="today-task">
                  <input
                    type="checkbox"
                    checked={t.done}
                    aria-label={t.done ? `Reabrir “${t.title}”` : `Concluir “${t.title}”`}
                    style={{ width: 20, height: 20, accentColor: "var(--c-accent)" }}
                    onChange={(e) => {
                      const done = e.currentTarget.checked;
                      start(async () => {
                        applyTask({ id: t.id, done });
                        fail(await enqueue(() => setTaskStatusAction(t.id, done ? "done" : "pending")));
                      });
                    }}
                  />
                  <span className="list-item-main">
                    <span className="list-item-title">{t.title}</span>
                    <span className="list-item-meta" style={late ? { color: "var(--c-danger)" } : undefined}>
                      {late ? `atrasada · ${formatShortDate(t.dueDate!, today)}` : t.dueTime ? `até ${t.dueTime}` : "hoje"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div>
        <h3 className="eyebrow" style={{ margin: "0 0 0.25rem" }}>
          Hábitos de hoje
        </h3>
        {habitList.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Nenhum hábito previsto. <Link href="/habitos">Hábitos</Link>
          </p>
        ) : (
          <ul className="list">
            {habitList.map((h) => (
              <li key={h.id} className={`list-item ${h.done ? "is-done" : ""}`} data-testid="today-habit">
                {h.quantity ? (
                  <Link href="/habitos" className="list-item-main" style={{ color: "inherit" }}>
                    <span className="list-item-title">{h.title}</span>
                    <span className="list-item-meta">{h.done ? "meta atingida" : "registrar quantidade"}</span>
                  </Link>
                ) : (
                  <label className="check list-item-main">
                    <input
                      type="checkbox"
                      checked={h.done}
                      onChange={(e) => {
                        const done = e.currentTarget.checked;
                        start(async () => {
                          applyHabit({ id: h.id, done });
                          fail(await enqueue(() => setHabitEntryAction(h.id, today, done ? 1 : 0)));
                        });
                      }}
                    />
                    <span className="list-item-title">{h.title}</span>
                  </label>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
