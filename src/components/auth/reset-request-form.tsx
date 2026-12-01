"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction } from "@/lib/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";

export function ResetRequestForm() {
  const [state, action] = useActionState(requestPasswordResetAction, initialActionState);
  return (
    <form action={action} className="card stack" noValidate>
      <div className="stack" style={{ ["--gap" as string]: "0.25rem" }}>
        <h1 style={{ fontSize: "1.6rem" }}>Recuperar senha</h1>
        <p className="muted">Enviaremos um link para você criar uma nova senha.</p>
      </div>
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      {!state.ok ? (
        <>
          <TextField
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={state.values?.email}
            error={state.fieldErrors?.email}
          />
          <SubmitButton className="btn btn-primary btn-block" pendingLabel="Enviando…">
            Enviar link
          </SubmitButton>
        </>
      ) : null}
      <p className="auth-foot">
        <Link href="/entrar">Voltar para entrar</Link>
      </p>
    </form>
  );
}
