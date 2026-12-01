"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePasswordAction } from "@/lib/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";

export function NewPasswordForm() {
  const [state, action] = useActionState(updatePasswordAction, initialActionState);
  return (
    <form action={action} className="card stack" noValidate>
      <h1 style={{ fontSize: "1.6rem" }}>Nova senha</h1>
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      {state.ok ? (
        <Link className="btn btn-primary" href="/inicio">
          Ir para o início
        </Link>
      ) : (
        <>
          <TextField
            label="Nova senha"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            hint="Mínimo de 8 caracteres, com letras e números."
            error={state.fieldErrors?.password}
          />
          <TextField
            label="Confirme a nova senha"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            error={state.fieldErrors?.confirm}
          />
          <SubmitButton className="btn btn-primary btn-block">Salvar nova senha</SubmitButton>
        </>
      )}
    </form>
  );
}
