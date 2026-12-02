"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { IconPlus, IconTarget, IconTrash } from "@/components/icons";
import { centsToInput, formatBRL, percentOf } from "@/lib/money";
import { formatShortDate, type DateOnly } from "@/lib/dates";
import { addContributionAction, deleteContributionAction, deleteSavingsGoalAction, saveSavingsGoalAction, setArchivedAction } from "../actions";
import type { SavingsGoal } from "../types";
import { MoneyField } from "./money-field";
import { useRun } from "./use-run";

export function SavingsManager({ goals, today }: { goals: SavingsGoal[]; today: DateOnly }) {
  const [editing, setEditing] = useState<{ goal?: SavingsGoal } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const { run } = useRun();
  const open = goals.find((g) => g.id === openId) ?? null;
  const active = goals.filter((g) => !g.archivedAt);
  const archived = goals.filter((g) => g.archivedAt);

  return (
    <>
      <div className="row-between">
        <p className="muted" style={{ margin: 0 }}>
          Objetivos de dinheiro guardado. Os valores registrados aqui não alteram o saldo das contas.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
          <IconPlus width={18} height={18} /> Nova reserva
        </button>
      </div>
      {active.length === 0 ? (
        <div className="card">
          <EmptyState icon={<IconTarget />} title="Nenhuma reserva ainda">
            Ex.: reserva de emergência, viagem, troca de celular.
          </EmptyState>
        </div>
      ) : (
        <div className="dash-grid">
          {active.map((g) => {
            const pct = percentOf(g.saved, g.targetAmount);
            return (
              <article key={g.id} className="card" data-testid="savings-card" aria-label={g.name}>
                <button type="button" className="link-btn" style={{ width: "100%", textAlign: "left" }} onClick={() => setOpenId(g.id)}>
                  <span className="row-between" style={{ flexWrap: "nowrap" }}>
                    <span className="card-title">{g.name}</span>
                    <strong>{pct}%</strong>
                  </span>
                  <span className="progress" role="progressbar" aria-valuenow={Math.min(100, pct)} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso de ${g.name}`}>
                    <span style={{ width: `${Math.min(100, pct)}%` }} />
                  </span>
                  <span className="list-item-meta">
                    <span className="amount" data-testid="savings-saved">
                      {formatBRL(g.saved)}
                    </span>{" "}
                    de {formatBRL(g.targetAmount)}
                    {g.targetDate ? ` · até ${formatShortDate(g.targetDate, today)}` : ""}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      )}
      {archived.length ? (
        <details>
          <summary className="muted">Reservas arquivadas ({archived.length})</summary>
          <ul className="list">
            {archived.map((g) => (
              <li key={g.id} className="list-item">
                <span className="list-item-main">{g.name}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => run(() => setArchivedAction("savings_goals", g.id, false))}>
                  Restaurar
                </button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <Sheet open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.goal ? "Editar reserva" : "Nova reserva"}>
        {editing ? <GoalForm key={editing.goal?.id ?? "new"} goal={editing.goal} onDone={() => setEditing(null)} /> : null}
      </Sheet>

      <Sheet open={Boolean(open)} onClose={() => setOpenId(null)} title={open?.name ?? "Reserva"}>
        {open ? (
          <div className="stack" style={{ ["--gap" as string]: "1.5rem" }}>
            <ContributionForm key={open.id} goalId={open.id} today={today} />
            <section className="stack" aria-label="Histórico">
              <h3 style={{ margin: 0 }}>Histórico</h3>
              {open.contributions.length === 0 ? <p className="muted">Nenhum movimento ainda.</p> : null}
              <ul className="list">
                {open.contributions.map((c) => (
                  <li key={c.id} className="list-item">
                    <span className="list-item-main">
                      <span className="list-item-title">{formatShortDate(c.contributedOn, today)}</span>
                      {c.note ? <span className="list-item-meta">{c.note}</span> : null}
                    </span>
                    <span className={`amount ${c.amount < 0 ? "amount-out" : "amount-in"}`}>{formatBRL(c.amount, { signed: true })}</span>
                    <button type="button" className="icon-btn" aria-label="Remover movimento" onClick={() => window.confirm("Remover este movimento?") && run(() => deleteContributionAction(c.id))}>
                      <IconTrash />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <div className="row" style={{ borderTop: "1px solid var(--c-line)", paddingTop: "1rem" }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setOpenId(null);
                  setEditing({ goal: open });
                }}
              >
                Editar
              </button>
              <button type="button" className="btn" onClick={() => run(() => setArchivedAction("savings_goals", open.id, true), (r) => r.ok && setOpenId(null))}>
                Arquivar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => window.confirm(`Excluir a reserva “${open.name}” e todo o histórico?`) && run(() => deleteSavingsGoalAction(open.id), (r) => r.ok && setOpenId(null))}
              >
                Excluir
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </>
  );
}

function GoalForm({ goal, onDone }: { goal?: SavingsGoal; onDone: () => void }) {
  const [state, action] = useFormAction(saveSavingsGoalAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="stack" noValidate>
      {goal ? <input type="hidden" name="id" value={goal.id} /> : null}
      <TextField label="Nome" name="name" required maxLength={80} autoFocus defaultValue={v.name ?? goal?.name} error={fe.name} />
      <MoneyField label="Quanto quer juntar" name="targetAmount" required defaultValue={v.targetAmount ?? (goal ? centsToInput(goal.targetAmount) : "")} error={fe.targetAmount} />
      <TextField label="Até quando (opcional)" name="targetDate" type="date" defaultValue={v.targetDate ?? goal?.targetDate ?? ""} error={fe.targetDate} />
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>Salvar</SubmitButton>
      </div>
    </form>
  );
}

function ContributionForm({ goalId, today }: { goalId: string; today: DateOnly }) {
  const [state, action] = useFormAction(addContributionAction);
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="stack" noValidate>
      <input type="hidden" name="goalId" value={goalId} />
      <div className="segmented" role="radiogroup" aria-label="Movimento" style={{ alignSelf: "flex-start" }}>
        <label className="segmented-option">
          <input type="radio" name="direction" value="in" defaultChecked={(v.direction ?? "in") === "in"} />
          <span>Guardar</span>
        </label>
        <label className="segmented-option">
          <input type="radio" name="direction" value="out" defaultChecked={v.direction === "out"} />
          <span>Retirar</span>
        </label>
      </div>
      <div className="form-grid">
        <MoneyField label="Valor" name="amount" required defaultValue={state.ok ? "" : (v.amount ?? "")} error={fe.amount} />
        <TextField label="Data" name="contributedOn" type="date" defaultValue={v.contributedOn ?? today} error={fe.contributedOn} />
      </div>
      <TextField label="Observação (opcional)" name="note" maxLength={200} defaultValue={state.ok ? "" : (v.note ?? "")} error={fe.note} />
      <SubmitButton>Registrar movimento</SubmitButton>
    </form>
  );
}
