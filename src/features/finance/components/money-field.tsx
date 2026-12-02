import type { InputHTMLAttributes } from "react";
import { FieldShell } from "@/components/ui/field";

/** Campo de valor em reais (texto, para aceitar "1.234,56"). */
export function MoneyField({ label, error, hint, ...input }: { label: string; error?: string | string[]; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell label={label} error={error} hint={hint}>
      {({ id, describedBy, invalid }) => (
        <span className="money-input">
          <span aria-hidden="true">R$</span>
          <input id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined} className="input" inputMode="decimal" autoComplete="off" placeholder="0,00" {...input} />
        </span>
      )}
    </FieldShell>
  );
}
