"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { ChecklistManager } from "@/components/ui/checklist-manager";
import { IconArchive, IconCheck, IconPlus, IconRestore, IconTarget, IconTrash } from "@/components/icons";
import { formatShortDate, type DateOnly } from "@/lib/dates";
import type { PlannerCategory } from "@/features/planner/categories";
import { addGoalStepAction, deleteGoalAction, deleteGoalStepAction, patchGoalAction, setGoalStepDoneAction } from "../actions";
import { deadlineText, goalProgress } from "../logic";
import { GOAL_STATUS_LABEL, type Goal, type GoalView } from "../types";
import { GoalForm } from "./goal-form";

const VIEWS: { id: GoalView; label: string; href: string }[] = [
  { id: "ativas", label: "Em andamento", href: "/metas" },
  { id: "concluidas", label: "Encerradas", href: "/metas?visao=concluidas" },
  { id: "arquivadas", label: "Arquivadas", href: "/metas?visao=arquivadas" },
];

export function GoalsBoard({ goals, categories, view, today }: { goals: Goal[]; categories: PlannerCategory[]; view: GoalView; today: DateOnly }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = goals.find((g) => g.id === openId) ?? null;
  const catById = new Map(categories.map((c) => [c.id, c]));

  function patch(g: Goal, p: { status?: string; archived?: boolean; manualProgress?: number }, close = false) {
    start(async () => {
      const r = await patchGoalAction(g.id, p);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
      if (r.ok && close) setOpenId(null);
    });
  }

  function remove(g: Goal) {
    if (!window.confirm(`Excluir a meta “${g.title}” e suas etapas? Essa ação não pode ser desfeita.`)) return;
    start(async () => {
      const r = await deleteGoalAction(g.id);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
      if (r.ok) setOpenId(null);
    });
  }

  return (
    <>
      <div className="row-between">
        <nav className="segmented" aria-label="Visão">
          {VIEWS.map((v) => (
            <Link key={v.id} href={v.href} aria-current={view === v.id ? "page" : undefined}>
              {v.label}
            </Link>
          ))}
        </nav>
        <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
          <IconPlus width={18} height={18} /> Nova meta
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<IconTarget />}
            title={view === "ativas" ? "Nenhuma meta em andamento" : view === "concluidas" ? "Nenhuma meta encerrada" : "Nenhuma meta arquivada"}
            action={
              view === "ativas" ? (
                <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
                  Definir uma meta
                </button>
              ) : null
            }
          >
            {view === "ativas" ? "Divida em etapas pequenas ou acompanhe por percentual." : null}
          </EmptyState>
        </div>
      ) : (
        <div className="dash-grid">
          {goals.map((g) => {
            const pct = goalProgress(g);
            const dl = g.status === "active" ? deadlineText(g.dueDate, today) : null;
            const cat = g.categoryId ? catById.get(g.categoryId) : undefined;
            return (
              <article key={g.id} className="card goal-card" data-testid="goal-card" aria-label={g.title}>
                <button type="button" className="link-btn" onClick={() => setOpenId(g.id)} style={{ textAlign: "left", width: "100%" }}>
                  <span className="row-between" style={{ flexWrap: "nowrap" }}>
                    <span className="card-title">{g.title}</span>
                    <strong style={{ fontVariantNumeric: "tabular-nums" }} data-testid="goal-progress">
                      {pct}%
                    </strong>
                  </span>
                  <span className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso de ${g.title}`}>
                    <span style={{ width: `${pct}%` }} />
                  </span>
                  <span className="list-item-meta" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {g.status !== "active" ? <span className={`chip ${g.status === "completed" ? "chip-success" : ""}`}>{GOAL_STATUS_LABEL[g.status]}</span> : null}
                    {g.progressMode === "steps" ? <span>{g.steps.filter((s) => s.done).length}/{g.steps.length} etapas</span> : null}
                    {g.dueDate ? <span style={dl?.late ? { color: "var(--c-danger)" } : undefined}>até {formatShortDate(g.dueDate, today)}{dl ? ` · ${dl.text}` : ""}</span> : null}
                    {cat ? <span>{cat.name}</span> : null}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      )}

      <Sheet open={creating} onClose={() => setCreating(false)} title="Nova meta">
        <GoalForm categories={categories} onDone={() => setCreating(false)} />
      </Sheet>

      <Sheet open={Boolean(open)} onClose={() => setOpenId(null)} title="Meta">
        {open ? (
          <div className="stack" style={{ ["--gap" as string]: "1.5rem" }}>
            {open.status === "active" && !open.archivedAt ? (
              <div className="row">
                <button type="button" className="btn btn-primary" onClick={() => patch(open, { status: "completed" })}>
                  <IconCheck width={18} height={18} /> Marcar como concluída
                </button>
                {open.progressMode === "manual" ? (
                  <div className="row" role="group" aria-label="Ajuste rápido de progresso">
                    {[-10, 10].map((d) => (
                      <button key={d} type="button" className="btn" onClick={() => patch(open, { manualProgress: Math.max(0, Math.min(100, open.manualProgress + d)) })}>
                        {d > 0 ? `+${d}%` : `${d}%`}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
            {open.progressMode === "steps" ? (
              <ChecklistManager
                items={open.steps}
                title="Etapas"
                noun="etapa"
                onAdd={(t) => addGoalStepAction(open.id, t)}
                onToggle={setGoalStepDoneAction}
                onDelete={deleteGoalStepAction}
              />
            ) : null}
            <GoalForm key={`${open.id}-${open.status}-${open.manualProgress}`} goal={open} categories={categories} onDone={() => setOpenId(null)} />
            <div className="row" style={{ borderTop: "1px solid var(--c-line)", paddingTop: "1rem" }}>
              {open.archivedAt ? (
                <button type="button" className="btn" onClick={() => patch(open, { archived: false }, true)}>
                  <IconRestore width={18} height={18} /> Restaurar
                </button>
              ) : (
                <button type="button" className="btn" onClick={() => patch(open, { archived: true }, true)}>
                  <IconArchive width={18} height={18} /> Arquivar
                </button>
              )}
              <button type="button" className="btn btn-danger" onClick={() => remove(open)}>
                <IconTrash width={18} height={18} /> Excluir
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </>
  );
}
