"use client";

import { useState } from "react";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { centsToInput } from "@/lib/money";
import type { DateOnly } from "@/lib/dates";
import { createTransactionAction, updateTransactionAction } from "../actions";
import { TX_KIND_LABEL, TX_KINDS, type Account, type Card, type FinanceCategory, type Transaction, type TxKind } from "../types";
import { MoneyField } from "./money-field";

export interface FinanceRefs {
  accounts: Account[];
  cards: Card[];
  categories: FinanceCategory[];
}

export function TransactionForm({
  tx,
  refs,
  defaultDate,
  defaultKind = "expense",
  onDone,
}: {
  tx?: Transaction;
  refs: FinanceRefs;
  defaultDate: DateOnly;
  defaultKind?: TxKind;
  onDone: () => void;
}) {
  const [state, action] = useFormAction(tx ? updateTransactionAction : createTransactionAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const [kind, setKind] = useState<TxKind>(tx?.kind ?? defaultKind);
  // Ativos + o que o lançamento já usa (mesmo que arquivado).
  const accounts = refs.accounts.filter((a) => !a.archivedAt || a.id === tx?.accountId || a.id === tx?.destinationAccountId);
  const cards = refs.cards.filter((c) => !c.archivedAt || c.id === tx?.cardId);
  const categories = refs.categories.filter((c) => (kind === "income" ? c.kind === "income" : c.kind === "expense") && (!c.archivedAt || c.id === tx?.categoryId));
  const sourceDefault = v.source ?? (tx ? (tx.cardId ? `c:${tx.cardId}` : tx.accountId ? `a:${tx.accountId}` : "") : accounts[0] ? `a:${accounts[0].id}` : "");
  const noAccounts = accounts.length === 0;

  return (
    <form action={action} className="stack" noValidate>
      {tx ? <input type="hidden" name="id" value={tx.id} /> : null}
      <div className="segmented" role="radiogroup" aria-label="Tipo de lançamento" style={{ alignSelf: "flex-start" }}>
        {TX_KINDS.map((k) => (
          <label key={k} className="segmented-option">
            <input type="radio" name="kind" value={k} defaultChecked={kind === k} onChange={() => setKind(k)} />
            <span>{TX_KIND_LABEL[k]}</span>
          </label>
        ))}
      </div>
      {noAccounts && kind !== "expense" ? (
        <p className="alert alert-warning" style={{ margin: 0 }}>
          Cadastre uma conta em “Contas e cartões” antes de registrar este tipo de lançamento.
        </p>
      ) : null}
      {kind === "card_payment" ? (
        <p className="muted" style={{ fontSize: "0.85rem", margin: 0 }}>
          O pagamento da fatura sai da conta e abate a dívida do cartão. Ele não conta como despesa — as compras já foram contadas.
        </p>
      ) : null}

      <div className="form-grid">
        <MoneyField label="Valor" name="amount" required defaultValue={v.amount ?? (tx ? centsToInput(tx.amount) : "")} error={fe.amount} autoFocus={!tx} />
        <TextField label="Data" name="occurredOn" type="date" required defaultValue={v.occurredOn ?? tx?.occurredOn ?? defaultDate} error={fe.occurredOn} />
      </div>
      <TextField label="Descrição" name="description" required maxLength={160} defaultValue={v.description ?? tx?.description} error={fe.description} />

      {kind === "expense" ? (
        <SelectField label="Pago com" name="source" defaultValue={sourceDefault} error={fe.source}>
          <option value="">Escolha…</option>
          {accounts.length ? (
            <optgroup label="Contas">
              {accounts.map((a) => (
                <option key={a.id} value={`a:${a.id}`}>
                  {a.name}
                </option>
              ))}
            </optgroup>
          ) : null}
          {cards.length ? (
            <optgroup label="Cartões de crédito">
              {cards.map((c) => (
                <option key={c.id} value={`c:${c.id}`}>
                  {c.name} (cartão)
                </option>
              ))}
            </optgroup>
          ) : null}
        </SelectField>
      ) : null}

      {kind === "income" || kind === "transfer" || kind === "card_payment" ? (
        <div className="form-grid">
          <SelectField label={kind === "income" ? "Recebido em" : kind === "transfer" ? "Da conta" : "Pago com a conta"} name="accountId" defaultValue={v.accountId ?? tx?.accountId ?? accounts[0]?.id ?? ""} error={fe.accountId}>
            <option value="">Escolha…</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </SelectField>
          {kind === "transfer" ? (
            <SelectField label="Para a conta" name="destinationAccountId" defaultValue={v.destinationAccountId ?? tx?.destinationAccountId ?? ""} error={fe.destinationAccountId}>
              <option value="">Escolha…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </SelectField>
          ) : null}
          {kind === "card_payment" ? (
            <SelectField label="Cartão" name="cardId" defaultValue={v.cardId ?? tx?.cardId ?? cards[0]?.id ?? ""} error={fe.cardId}>
              <option value="">Escolha…</option>
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </SelectField>
          ) : null}
        </div>
      ) : null}

      {kind === "income" || kind === "expense" ? (
        <>
          <SelectField label="Categoria" name="categoryId" defaultValue={v.categoryId ?? tx?.categoryId ?? ""} error={fe.categoryId} key={kind}>
            <option value="">Sem categoria</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectField>
          <label className="check">
            <input type="checkbox" name="pending" defaultChecked={tx?.status === "pending"} />
            <span>{kind === "income" ? "Ainda não recebi (a receber)" : "Ainda não paguei (a pagar)"}</span>
          </label>
        </>
      ) : null}

      <TextAreaField label="Observações" name="notes" rows={2} maxLength={2000} defaultValue={v.notes ?? tx?.notes ?? ""} error={fe.notes} />
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>{tx ? "Salvar alterações" : "Registrar"}</SubmitButton>
      </div>
    </form>
  );
}
