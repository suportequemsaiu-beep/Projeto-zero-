"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { ChecklistManager } from "@/components/ui/checklist-manager";
import { IconArchive, IconCheck, IconPause, IconPlay, IconPlus, IconRestore, IconTarget, IconTrash } from "@/components/icons";
import { formatShortDate, type DateOnly } from "@/lib/dates";
import type { PlannerCategory } from "@/features/planner/categories";
import { addGoalProgressAction, addGoalStepAction, deleteGoalAction, deleteGoalStepAction, setGoalStatusAction, setGoalStepDoneAction } from "../actions";
import { deadlineText, goalProgress, isOpenGoal, numericProgressText } from "../logic";
import { GOAL_STATUS_LABEL, type Goal, type GoalView } from "../types";
import { GoalForm } from "./goal-form";

const VIEWS: { id: GoalView; label: string; href: string }[] = [
  { id: "ativas", label: "Em andamento", href: "/metas" },
  { id: "concluidas", label: "Concluídas", href: "/metas?visao=concluidas" },
  { id: "arquivadas", label: "Arquivadas", href: "/metas?visao=arquivadas" },
];

export function GoalsBoard({ goals, categories, view, today }: { goals: Goal[]; categories: PlannerCategory[]; view: GoalView; today: DateOnly }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = goals.find((g) => g.id === openId) ?? null;
  const catById = new Map(categories.map((c) => [c.id, c]));

  function setStatus(g: Goal, status: Goal["status"], close = false) {
    start(async () => {
      const r = await setGoalStatusAction(g.id, status);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
      if (r.ok && close) setOpenId(null);
    });
  }

  function progress(g: Goal, sign: 1 | -1) {
    const raw = window.prompt(sign > 0 ? `Quanto avançou? (${g.unit ?? ""})` : `Quanto corrigir para baixo? (${g.unit ?? ""})`);
    if (!raw) return;
    const t = raw.trim();
    const amount = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
    if (!Number.isFinite(amount) || amount <= 0) return void toast.show("Informe um número maior que zero.", { tone: "error" });
    start(async () => {
      const r = await addGoalProgressAction(g.id, sign * amount);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
    });
  }

  function remove(g: Goal) {
    if (!window.confirm(`Excluir a meta “${g.title}”? Ela some das listas.`)) return;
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
            title={view === "ativas" ? "Nenhuma meta em andamento" : view === "concluidas" ? "Nenhuma meta concluída" : "Nenhuma meta arquivada"}
            action={
              view === "ativas" ? (
                <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
                  Definir uma meta
                </button>
              ) : null
            }
          >
            {view === "ativas" ? "Divida em etapas, acompanhe um valor (ex.: 12 livros) ou apenas marque quando concluir." : null}
          </EmptyState>
        </div>
      ) : (
        <div className="dash-grid">
          {goals.map((g) => {
            const pct = goalProgress(g);
            const dl = isOpenGoal(g) ? deadlineText(g.dueDate, today) : null;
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
                    {g.status !== "in_progress" ? <span className={`chip ${g.status === "completed" ? "chip-success" : ""}`}>{GOAL_STATUS_LABEL[g.status]}</span> : null}
                    {g.type === "milestones" ? <span>{g.steps.filter((s) => s.done).length}/{g.steps.length} etapas</span> : null}
                    {g.type === "numeric" ? <span data-testid="goal-value">{numericProgressText(g)}</span> : null}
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
            {isOpenGoal(open) ? (
              <div className="row">
                <button type="button" className="btn btn-primary" onClick={() => setStatus(open, "completed")}>
                  <IconCheck width={18} height={18} /> Marcar como concluída
                </button>
                {open.status === "paused" ? (
                  <button type="button" className="btn" onClick={() => setStatus(open, "in_progress")}>
                    <IconPlay width={18} height={18} /> Retomar
                  </button>
                ) : (
                  <button type="button" className="btn" onClick={() => setStatus(open, "paused")}>
                    <IconPause width={18} height={18} /> Pausar
                  </button>
                )}
              </div>
            ) : null}
            {open.type === "numeric" ? (
              <section className="stack" style={{ ["--gap" as string]: "0.5rem" }} aria-label="Progresso">
                <p style={{ margin: 0 }}>
                  <strong>{numericProgressText(open)}</strong> · {goalProgress(open)}%
                </p>
                {open.status !== "archived" ? (
                  <div className="row">
                    <button type="button" className="btn" onClick={() => progress(open, 1)}>
                      <IconPlus width={18} height={18} /> Registrar avanço
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => progress(open, -1)}>
                      Corrigir para baixo
                    </button>
                  </div>
                ) : null}
              </section>
            ) : null}
            {open.type === "milestones" ? (
              <ChecklistManager
                items={open.steps}
                title="Etapas"
                noun="etapa"
                onAdd={(t) => addGoalStepAction(open.id, t)}
                onToggle={setGoalStepDoneAction}
                onDelete={deleteGoalStepAction}
              />
            ) : null}
            <GoalForm key={`${open.id}-${open.status}-${open.targetValue}`} goal={open} categories={categories} onDone={() => setOpenId(null)} />
            <div className="row" style={{ borderTop: "1px solid var(--c-line)", paddingTop: "1rem" }}>
              {open.status === "archived" ? (
                <button type="button" className="btn" onClick={() => setStatus(open, "in_progress", true)}>
                  <IconRestore width={18} height={18} /> Restaurar
                </button>
              ) : (
                <button type="button" className="btn" onClick={() => setStatus(open, "archived", true)}>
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
