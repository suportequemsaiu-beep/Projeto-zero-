"use client";

import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { IconSearch, IconTrash, IconWallet } from "@/components/icons";
import { formatLongDate, type DateOnly } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import { deleteTransactionAction } from "../actions";
import { displaySign } from "../logic";
import { TX_KIND_LABEL, TX_KINDS, type Transaction } from "../types";
import { TransactionForm, type FinanceRefs } from "./transaction-form";

export function TransactionsList({ txs, refs, today, hasFilters }: { txs: Transaction[]; refs: FinanceRefs; today: DateOnly; hasFilters: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const toast = useToast();
  const [, start] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = txs.find((t) => t.id === editingId) ?? null;
  const names = useMemo(() => {
    const m = new Map<string, string>();
    refs.accounts.forEach((a) => m.set(a.id, a.name));
    refs.cards.forEach((c) => m.set(c.id, c.name));
    refs.categories.forEach((c) => m.set(c.id, c.name));
    return m;
  }, [refs]);
  const byDate = useMemo(() => {
    const g = new Map<string, Transaction[]>();
    for (const t of txs) g.set(t.occurredOn, [...(g.get(t.occurredOn) ?? []), t]);
    return [...g.entries()];
  }, [txs]);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }

  function remove(t: Transaction) {
    if (!window.confirm(`Excluir o lançamento “${t.description}” de ${formatBRL(t.amount)}?`)) return;
    start(async () => {
      const r = await deleteTransactionAction(t.id);
      toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
      if (r.ok) setEditingId(null);
    });
  }

  function meta(t: Transaction): string {
    const parts: string[] = [];
    if (t.kind === "transfer") parts.push(`${names.get(t.accountId ?? "") ?? "?"} → ${names.get(t.destinationAccountId ?? "") ?? "?"}`);
    else if (t.kind === "card_payment") parts.push(`Fatura ${names.get(t.cardId ?? "") ?? ""} · ${names.get(t.accountId ?? "") ?? ""}`);
    else {
      parts.push(t.cardId ? `${names.get(t.cardId) ?? "Cartão"} (cartão)` : (names.get(t.accountId ?? "") ?? ""));
      if (t.categoryId) parts.push(names.get(t.categoryId) ?? "");
    }
    return parts.filter(Boolean).join(" · ");
  }

  return (
    <>
      <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 170px), 1fr))" }}>
        <div className="search">
          <IconSearch />
          <input
            className="input"
            type="search"
            aria-label="Buscar lançamentos"
            placeholder="Buscar descrição"
            defaultValue={params.get("q") ?? ""}
            onKeyDown={(e) => e.key === "Enter" && setParam("q", e.currentTarget.value.trim() || null)}
            onBlur={(e) => (e.currentTarget.value.trim() || null) !== params.get("q") && setParam("q", e.currentTarget.value.trim() || null)}
          />
        </div>
        <select className="select" aria-label="Filtrar por tipo" value={params.get("tipo") ?? ""} onChange={(e) => setParam("tipo", e.target.value || null)}>
          <option value="">Todos os tipos</option>
          {TX_KINDS.map((k) => (
            <option key={k} value={k}>
              {TX_KIND_LABEL[k]}
            </option>
          ))}
        </select>
        <select
          className="select"
          aria-label="Filtrar por conta ou cartão"
          value={params.get("conta") ? `a:${params.get("conta")}` : params.get("cartao") ? `c:${params.get("cartao")}` : ""}
          onChange={(e) => {
            const next = new URLSearchParams(params.toString());
            next.delete("conta");
            next.delete("cartao");
            const [k, id] = e.target.value.split(":");
            if (id) next.set(k === "a" ? "conta" : "cartao", id);
            router.replace(`${pathname}?${next}`, { scroll: false });
          }}
        >
          <option value="">Todas as contas e cartões</option>
          {refs.accounts.map((a) => (
            <option key={a.id} value={`a:${a.id}`}>
              {a.name}
            </option>
          ))}
          {refs.cards.map((c) => (
            <option key={c.id} value={`c:${c.id}`}>
              {c.name} (cartão)
            </option>
          ))}
        </select>
        <select className="select" aria-label="Filtrar por categoria" value={params.get("categoria") ?? ""} onChange={(e) => setParam("categoria", e.target.value || null)}>
          <option value="">Todas as categorias</option>
          {refs.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.kind === "income" ? "receita" : "despesa"})
            </option>
          ))}
        </select>
      </div>

      {txs.length === 0 ? (
        <div className="card">
          <EmptyState icon={<IconWallet />} title={hasFilters ? "Nenhum lançamento com esses filtros" : "Nenhum lançamento neste mês"}>
            {hasFilters ? null : "Registre receitas, despesas, transferências e pagamentos de fatura."}
          </EmptyState>
        </div>
      ) : (
        byDate.map(([date, list]) => (
          <section key={date} className="card card-compact" aria-label={formatLongDate(date)}>
            <h3 className="eyebrow" style={{ margin: "0 0 0.25rem" }}>
              {date === today ? "Hoje" : formatLongDate(date)}
            </h3>
            <ul className="list">
              {list.map((t) => {
                const sign = displaySign(t);
                return (
                  <li key={t.id} className="list-item" data-testid="tx-item">
                    <button type="button" className="link-btn list-item-main" style={{ textAlign: "left" }} onClick={() => setEditingId(t.id)}>
                      <span className="list-item-title">
                        {t.description}
                        {t.status === "pending" ? <span className="chip chip-warning" style={{ marginLeft: "0.4rem" }}>{t.kind === "income" ? "a receber" : "a pagar"}</span> : null}
                      </span>
                      <span className="list-item-meta">
                        {TX_KIND_LABEL[t.kind]} · {meta(t)}
                      </span>
                    </button>
                    <span className={`amount ${sign > 0 ? "amount-in" : sign < 0 ? "amount-out" : ""}`}>
                      {sign < 0 ? "−" : sign > 0 ? "+" : ""}
                      {formatBRL(t.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}

      <Sheet open={Boolean(editing)} onClose={() => setEditingId(null)} title="Editar lançamento">
        {editing ? (
          <div className="stack" style={{ ["--gap" as string]: "1.5rem" }}>
            <TransactionForm key={editing.id} tx={editing} refs={refs} defaultDate={editing.occurredOn} onDone={() => setEditingId(null)} />
            <div className="row" style={{ borderTop: "1px solid var(--c-line)", paddingTop: "1rem" }}>
              <button type="button" className="btn btn-danger" onClick={() => remove(editing)}>
                <IconTrash width={18} height={18} /> Excluir lançamento
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </>
  );
}
