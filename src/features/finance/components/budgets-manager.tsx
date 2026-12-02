"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { IconChart, IconPlus } from "@/components/icons";
import { centsToInput, formatBRL, percentOf, type Cents } from "@/lib/money";
import type { DateOnly } from "@/lib/dates";
import { deleteBudgetAction, saveBudgetAction } from "../actions";
import type { Budget, FinanceCategory } from "../types";
import { MoneyField } from "./money-field";
import { useRun } from "./use-run";

export function BudgetsManager({ month, budgets, categories, spent }: { month: DateOnly; budgets: Budget[]; categories: FinanceCategory[]; spent: Record<string, Cents> }) {
  const [editing, setEditing] = useState<{ budget?: Budget } | null>(null);
  const { run } = useRun();
  const catById = new Map(categories.map((c) => [c.id, c]));
  const expenseCats = categories.filter((c) => c.kind === "expense" && !c.archivedAt);
  const free = expenseCats.filter((c) => !budgets.some((b) => b.categoryId === c.id));
  const total = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + (spent[b.categoryId] ?? 0), 0);

  return (
    <>
      <div className="row-between">
        <p className="muted" style={{ margin: 0 }}>
          Limite por categoria de despesa neste mês. Compras no cartão contam na data da compra.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})} disabled={!free.length}>
          <IconPlus width={18} height={18} /> Novo orçamento
        </button>
      </div>
      {budgets.length === 0 ? (
        <div className="card">
          <EmptyState icon={<IconChart />} title="Nenhum orçamento neste mês">
            Defina quanto pretende gastar em cada categoria e acompanhe ao longo do mês.
          </EmptyState>
        </div>
      ) : (
        <div className="card stack">
          <div className="bar-row">
            <strong>Total</strong>
            <span className="amount">
              {formatBRL(totalSpent)} de {formatBRL(total)}
            </span>
            <span className={`progress ${totalSpent > total ? "progress-over" : ""}`} aria-hidden="true">
              <span style={{ width: `${Math.min(100, percentOf(totalSpent, total))}%` }} />
            </span>
          </div>
          <ul className="list">
            {budgets.map((b) => {
              const used = spent[b.categoryId] ?? 0;
              const pct = percentOf(used, b.amount);
              const cat = catById.get(b.categoryId);
              return (
                <li key={b.id} className="list-item" data-testid="budget-item" style={{ display: "block" }}>
                  <div className="bar-row">
                    <button type="button" className="link-btn" onClick={() => setEditing({ budget: b })}>
                      <span className="list-item-title">{cat?.name ?? "Categoria"}</span>
                    </button>
                    <span className={`amount ${used > b.amount ? "amount-out" : ""}`}>
                      {formatBRL(used)} / {formatBRL(b.amount)}
                    </span>
                    <span className={`progress ${used > b.amount ? "progress-over" : ""}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Uso do orçamento de ${cat?.name}`}>
                      <span style={{ width: `${Math.min(100, pct)}%` }} />
                    </span>
                    <span className="muted" style={{ fontSize: "0.8rem" }}>
                      {used > b.amount ? `Passou ${formatBRL(used - b.amount)}` : `Restam ${formatBRL(b.amount - used)}`} · {pct}%
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <Sheet open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.budget ? "Editar orçamento" : "Novo orçamento"}>
        {editing ? (
          <div className="stack" style={{ ["--gap" as string]: "1.5rem" }}>
            <BudgetForm key={editing.budget?.id ?? "new"} month={month} budget={editing.budget} categories={editing.budget ? expenseCats.concat(catById.get(editing.budget.categoryId) ?? []) : free} onDone={() => setEditing(null)} />
            {editing.budget ? (
              <button type="button" className="btn btn-danger" style={{ alignSelf: "flex-start" }} onClick={() => run(() => deleteBudgetAction(editing.budget!.id), (r) => r.ok && setEditing(null))}>
                Remover orçamento
              </button>
            ) : null}
          </div>
        ) : null}
      </Sheet>
    </>
  );
}

function BudgetForm({ month, budget, categories, onDone }: { month: DateOnly; budget?: Budget; categories: FinanceCategory[]; onDone: () => void }) {
  const [state, action] = useFormAction(saveBudgetAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const unique = [...new Map(categories.map((c) => [c.id, c])).values()];
  return (
    <form action={action} className="stack" noValidate>
      <input type="hidden" name="month" value={month} />
      {budget ? <input type="hidden" name="categoryId" value={budget.categoryId} /> : null}
      <SelectField label="Categoria" name={budget ? "_categoryLabel" : "categoryId"} defaultValue={v.categoryId ?? budget?.categoryId ?? ""} disabled={Boolean(budget)} error={fe.categoryId}>
        <option value="">Escolha…</option>
        {unique.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <MoneyField label="Limite no mês" name="amount" required autoFocus defaultValue={v.amount ?? (budget ? centsToInput(budget.amount) : "")} error={fe.amount} />
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>Salvar</SubmitButton>
      </div>
    </form>
  );
}
