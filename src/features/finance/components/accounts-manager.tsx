"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { IconCard, IconPlus, IconWallet } from "@/components/icons";
import { centsToInput, formatBRL, type Cents } from "@/lib/money";
import { deleteOwnedAction, saveAccountAction, saveCardAction, setArchivedAction } from "../actions";
import { ACCOUNT_KIND_LABEL, ACCOUNT_KINDS, type Account, type Card } from "../types";
import { MoneyField } from "./money-field";
import { useRun } from "./use-run";

type Editing = { type: "account"; item?: Account } | { type: "card"; item?: Card } | null;

export function AccountsManager({
  accounts,
  cards,
  balances,
  projected,
  outstanding,
}: {
  accounts: Account[];
  cards: Card[];
  balances: Record<string, Cents>;
  projected: Record<string, Cents>;
  outstanding: Record<string, Cents>;
}) {
  const [editing, setEditing] = useState<Editing>(null);
  const [showArchived, setShowArchived] = useState(false);
  const { run } = useRun();
  const close = () => setEditing(null);
  const visibleAccounts = accounts.filter((a) => showArchived || !a.archivedAt);
  const visibleCards = cards.filter((c) => showArchived || !c.archivedAt);
  const hasArchived = accounts.some((a) => a.archivedAt) || cards.some((c) => c.archivedAt);

  return (
    <>
      <section className="stack">
        <div className="row-between">
          <h2 style={{ margin: 0 }}>Contas</h2>
          <button type="button" className="btn" onClick={() => setEditing({ type: "account" })}>
            <IconPlus width={18} height={18} /> Nova conta
          </button>
        </div>
        {visibleAccounts.length === 0 ? (
          <div className="card">
            <EmptyState icon={<IconWallet />} title="Nenhuma conta cadastrada">
              Cadastre onde seu dinheiro fica: conta corrente, poupança, carteira…
            </EmptyState>
          </div>
        ) : (
          <div className="dash-grid">
            {visibleAccounts.map((a) => (
              <article key={a.id} className="card card-compact" data-testid="account-card" aria-label={a.name}>
                <div className="row-between" style={{ flexWrap: "nowrap" }}>
                  <div>
                    <div className="card-title">{a.name}</div>
                    <div className="muted" style={{ fontSize: "0.82rem" }}>
                      {ACCOUNT_KIND_LABEL[a.kind]}
                      {a.archivedAt ? " · arquivada" : ""}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className={`amount ${balances[a.id] < 0 ? "amount-out" : ""}`} data-testid="account-balance">
                      {formatBRL(balances[a.id] ?? 0)}
                    </div>
                    {projected[a.id] !== balances[a.id] ? (
                      <div className="muted" style={{ fontSize: "0.78rem" }}>
                        previsto {formatBRL(projected[a.id] ?? 0)}
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className="row" style={{ marginTop: "0.6rem", ["--gap" as string]: "0.35rem" }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ type: "account", item: a })}>
                    Editar
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => run(() => setArchivedAction("financial_accounts", a.id, !a.archivedAt))}>
                    {a.archivedAt ? "Restaurar" : "Arquivar"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => window.confirm(`Excluir a conta “${a.name}”? Só é possível se não houver lançamentos nela.`) && run(() => deleteOwnedAction("financial_accounts", a.id))}
                  >
                    Excluir
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="stack">
        <div className="row-between">
          <h2 style={{ margin: 0 }}>Cartões de crédito</h2>
          <button type="button" className="btn" onClick={() => setEditing({ type: "card" })}>
            <IconPlus width={18} height={18} /> Novo cartão
          </button>
        </div>
        {visibleCards.length === 0 ? (
          <div className="card">
            <EmptyState icon={<IconCard />} title="Nenhum cartão cadastrado" />
          </div>
        ) : (
          <div className="dash-grid">
            {visibleCards.map((c) => {
              const owed = outstanding[c.id] ?? 0;
              const pct = c.creditLimit ? Math.min(100, Math.round((owed / c.creditLimit) * 100)) : null;
              return (
                <article key={c.id} className="card card-compact" data-testid="card-card" aria-label={c.name}>
                  <div className="row-between" style={{ flexWrap: "nowrap" }}>
                    <div>
                      <div className="card-title">{c.name}</div>
                      <div className="muted" style={{ fontSize: "0.82rem" }}>
                        {c.closingDay ? `fecha dia ${c.closingDay}` : ""}
                        {c.closingDay && c.dueDay ? " · " : ""}
                        {c.dueDay ? `vence dia ${c.dueDay}` : ""}
                        {c.archivedAt ? " · arquivado" : ""}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="muted" style={{ fontSize: "0.75rem" }}>
                        em aberto
                      </div>
                      <div className="amount" data-testid="card-outstanding">
                        {formatBRL(owed)}
                      </div>
                    </div>
                  </div>
                  {pct !== null ? (
                    <div style={{ marginTop: "0.5rem" }}>
                      <span className={`progress ${pct >= 100 ? "progress-over" : ""}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Uso do limite de ${c.name}`}>
                        <span style={{ width: `${pct}%` }} />
                      </span>
                      <span className="muted" style={{ fontSize: "0.78rem" }}>
                        {pct}% do limite de {formatBRL(c.creditLimit!)}
                      </span>
                    </div>
                  ) : null}
                  <div className="row" style={{ marginTop: "0.6rem", ["--gap" as string]: "0.35rem" }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ type: "card", item: c })}>
                      Editar
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => run(() => setArchivedAction("credit_cards", c.id, !c.archivedAt))}>
                      {c.archivedAt ? "Restaurar" : "Arquivar"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => window.confirm(`Excluir o cartão “${c.name}”? Só é possível se não houver lançamentos nele.`) && run(() => deleteOwnedAction("credit_cards", c.id))}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <p className="muted" style={{ fontSize: "0.82rem" }}>
          “Em aberto” = compras no cartão menos pagamentos de fatura. Fechamento e vencimento são apenas informativos nesta versão: o cálculo por fatura, parcelamentos e orçamento por cartão ainda dependem de definição.
        </p>
      </section>

      {hasArchived ? (
        <label className="check">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.currentTarget.checked)} />
          <span>Mostrar arquivados</span>
        </label>
      ) : null}

      <Sheet open={editing?.type === "account"} onClose={close} title={editing?.item ? "Editar conta" : "Nova conta"}>
        {editing?.type === "account" ? <AccountForm key={editing.item?.id ?? "new"} account={editing.item} onDone={close} /> : null}
      </Sheet>
      <Sheet open={editing?.type === "card"} onClose={close} title={editing?.item ? "Editar cartão" : "Novo cartão"}>
        {editing?.type === "card" ? <CardForm key={editing.item?.id ?? "new"} card={editing.item} onDone={close} /> : null}
      </Sheet>
    </>
  );
}

function AccountForm({ account, onDone }: { account?: Account; onDone: () => void }) {
  const [state, action] = useFormAction(saveAccountAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="stack" noValidate>
      {account ? <input type="hidden" name="id" value={account.id} /> : null}
      <TextField label="Nome" name="name" required maxLength={60} autoFocus defaultValue={v.name ?? account?.name} error={fe.name} placeholder="Ex.: Nubank, Carteira" />
      <SelectField label="Tipo" name="kind" defaultValue={v.kind ?? account?.kind ?? "checking"} error={fe.kind}>
        {ACCOUNT_KINDS.map((k) => (
          <option key={k} value={k}>
            {ACCOUNT_KIND_LABEL[k]}
          </option>
        ))}
      </SelectField>
      <MoneyField
        label="Saldo inicial"
        name="openingBalance"
        defaultValue={v.openingBalance ?? (account ? centsToInput(account.openingBalance) : "")}
        error={fe.openingBalance}
        hint="Quanto havia na conta quando começou a usar o app. Use “-” para saldo negativo."
      />
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>Salvar</SubmitButton>
      </div>
    </form>
  );
}

function CardForm({ card, onDone }: { card?: Card; onDone: () => void }) {
  const [state, action] = useFormAction(saveCardAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="stack" noValidate>
      {card ? <input type="hidden" name="id" value={card.id} /> : null}
      <TextField label="Nome do cartão" name="name" required maxLength={60} autoFocus defaultValue={v.name ?? card?.name} error={fe.name} />
      <MoneyField label="Limite (opcional)" name="creditLimit" defaultValue={v.creditLimit ?? (card?.creditLimit != null ? centsToInput(card.creditLimit) : "")} error={fe.creditLimit} />
      <div className="form-grid">
        <TextField label="Dia de fechamento" name="closingDay" type="number" inputMode="numeric" min={1} max={31} defaultValue={v.closingDay ?? card?.closingDay ?? ""} error={fe.closingDay} />
        <TextField label="Dia de vencimento" name="dueDay" type="number" inputMode="numeric" min={1} max={31} defaultValue={v.dueDay ?? card?.dueDay ?? ""} error={fe.dueDay} />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>Salvar</SubmitButton>
      </div>
    </form>
  );
}
