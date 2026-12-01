"use client";

import { useFormStatus } from "react-dom";
import type { ButtonHTMLAttributes, ReactNode } from "react";

/** Botão de envio que mostra estado de carregamento e evita envio duplo. */
export function SubmitButton({
  children,
  pendingLabel = "Salvando…",
  className = "btn btn-primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { pendingLabel?: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending || props.disabled} aria-busy={pending} {...props}>
      {pending ? (
        <>
          <span className="spinner" aria-hidden="true" />
          <span>{pendingLabel}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
