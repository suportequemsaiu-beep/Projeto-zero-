"use client";

import { useActionState } from "react";
import { initialActionState } from "@/lib/action-state";
import { changePasswordAction, updateDisplayNameAction } from "@/lib/auth/account-actions";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";

export function DisplayNameForm({ initial }: { initial: string }) {
  const [state, action] = useActionState(updateDisplayNameAction, initialActionState);
  return (
    <form action={action} className="stack" noValidate>
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <TextField label="Como quer ser chamado(a)" name="name" defaultValue={initial} maxLength={80} required error={state.fieldErrors?.name} />
      <div className="form-actions">
        <SubmitButton>Salvar nome</SubmitButton>
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePasswordAction, initialActionState);
  return (
    <form action={action} className="stack" noValidate key={state.ok ? "done" : "form"}>
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <TextField label="Senha atual" name="current" type="password" autoComplete="current-password" required error={state.fieldErrors?.current} />
      <div className="form-grid">
        <TextField label="Nova senha" name="password" type="password" autoComplete="new-password" required hint="Mínimo de 8 caracteres, com letras e números." error={state.fieldErrors?.password} />
        <TextField label="Confirme a nova senha" name="confirm" type="password" autoComplete="new-password" required error={state.fieldErrors?.confirm} />
      </div>
      <div className="form-actions">
        <SubmitButton>Alterar senha</SubmitButton>
      </div>
    </form>
  );
}
