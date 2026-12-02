"use client";

import { useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import { useFormAction } from "@/components/ui/use-form-action";
import { SubmitButton } from "@/components/ui/submit-button";
import { IconEdit, IconTrash } from "@/components/icons";
import { createFolderAction, deleteFolderAction, renameFolderAction } from "../actions";
import type { NoteFolder } from "../types";

export function FolderManager({ folders }: { folders: NoteFolder[] }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [state, action] = useFormAction(createFolderAction);

  return (
    <div className="stack">
      <form action={action} className="row" style={{ flexWrap: "nowrap", alignItems: "flex-start" }} key={state.ok ? state.message : "f"}>
        <label className="field" style={{ flex: 1 }}>
          <span className="visually-hidden">Nome da nova pasta</span>
          <input className="input" name="name" placeholder="Nova pasta" maxLength={60} aria-label="Nome da nova pasta" defaultValue={state.ok ? "" : (state.values?.name ?? "")} />
          {state.fieldErrors?.name ? <span className="field-error">{state.fieldErrors.name[0]}</span> : null}
        </label>
        <SubmitButton>Criar</SubmitButton>
      </form>
      {folders.length === 0 ? <p className="muted">Nenhuma pasta ainda.</p> : null}
      <ul className="list">
        {folders.map((f) => (
          <li key={f.id} className="list-item">
            <span className="list-item-main list-item-title">{f.name}</span>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Renomear pasta ${f.name}`}
              onClick={() => {
                const name = window.prompt("Novo nome da pasta", f.name);
                if (!name || name.trim() === f.name) return;
                start(async () => {
                  const r = await renameFolderAction(f.id, name);
                  toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
                });
              }}
            >
              <IconEdit />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Excluir pasta ${f.name}`}
              onClick={() => {
                if (!window.confirm(`Excluir a pasta “${f.name}”? As anotações dela não serão apagadas; ficarão sem pasta.`)) return;
                start(async () => {
                  const r = await deleteFolderAction(f.id);
                  toast.show(r.message ?? "", { tone: r.ok ? "default" : "error" });
                });
              }}
            >
              <IconTrash />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
