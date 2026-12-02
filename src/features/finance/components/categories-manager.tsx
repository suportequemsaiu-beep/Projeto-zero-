"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/components/ui/use-form-action";
import { IconPlus } from "@/components/icons";
import { deleteOwnedAction, saveCategoryAction, setArchivedAction } from "../actions";
import type { FinanceCategory } from "../types";
import { useRun } from "./use-run";

const COLORS = ["#7d5f22", "#a2482a", "#a82e59", "#634a9b", "#24587e", "#2e6a45", "#3b4149", "#7a2b26"];

export function CategoriesManager({ categories }: { categories: FinanceCategory[] }) {
  const [editing, setEditing] = useState<{ kind: "income" | "expense"; item?: FinanceCategory } | null>(null);
  const { run } = useRun();
  return (
    <>
      {(["expense", "income"] as const).map((kind) => (
        <section key={kind} className="card stack" aria-label={kind === "expense" ? "Categorias de despesa" : "Categorias de receita"}>
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>
              {kind === "expense" ? "Despesas" : "Receitas"}
            </h2>
            <button type="button" className="btn btn-sm" onClick={() => setEditing({ kind })}>
              <IconPlus width={16} height={16} /> Nova
            </button>
          </div>
          <ul className="list">
            {categories
              .filter((c) => c.kind === kind)
              .map((c) => (
                <li key={c.id} className="list-item" data-testid="fin-category" style={c.archivedAt ? { opacity: 0.55 } : undefined}>
                  <span className="dot" style={{ ["--dot" as string]: c.color }} aria-hidden="true" />
                  <span className="list-item-main list-item-title">
                    {c.name}
                    {c.archivedAt ? <span className="muted"> (arquivada)</span> : null}
                  </span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ kind, item: c })}>
                    Editar
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => run(() => setArchivedAction("financial_categories", c.id, !c.archivedAt))}>
                    {c.archivedAt ? "Restaurar" : "Arquivar"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => window.confirm(`Excluir a categoria “${c.name}”? Só é possível se nenhum lançamento a usa.`) && run(() => deleteOwnedAction("financial_categories", c.id))}
                  >
                    Excluir
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <Sheet open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.item ? "Editar categoria" : "Nova categoria"}>
        {editing ? <CategoryForm key={editing.item?.id ?? editing.kind} kind={editing.kind} category={editing.item} onDone={() => setEditing(null)} /> : null}
      </Sheet>
    </>
  );
}

function CategoryForm({ kind, category, onDone }: { kind: "income" | "expense"; category?: FinanceCategory; onDone: () => void }) {
  const [state, action] = useFormAction(saveCategoryAction, { onSuccess: onDone });
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const color = v.color ?? category?.color ?? COLORS[0];
  return (
    <form action={action} className="stack" noValidate>
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      <input type="hidden" name="kind" value={kind} />
      <TextField label="Nome" name="name" required maxLength={40} autoFocus defaultValue={v.name ?? category?.name} error={fe.name} />
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label">Cor</legend>
        <div className="row" style={{ ["--gap" as string]: "0.4rem" }}>
          {COLORS.map((c) => (
            <label key={c} className="swatch-option" title={c}>
              <input type="radio" name="color" value={c} defaultChecked={color === c} aria-label={`Cor ${c}`} />
              <span style={{ background: c }} />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancelar
        </button>
        <SubmitButton>Salvar</SubmitButton>
      </div>
    </form>
  );
}
