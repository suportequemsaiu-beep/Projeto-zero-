"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction } from "@/lib/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";

export function SignUpForm() {
  const [state, action] = useActionState(signUpAction, initialActionState);
  if (state.ok) {
    return (
      <div className="card stack">
        <h1 style={{ fontSize: "1.6rem" }}>Confirme seu e-mail</h1>
        <Alert tone="success">{state.message}</Alert>
        <p className="muted">Não chegou? Confira a caixa de spam ou tente se cadastrar novamente em alguns minutos.</p>
        <Link className="btn" href="/entrar">
          Voltar para entrar
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="card stack" noValidate>
      <div className="stack" style={{ ["--gap" as string]: "0.25rem" }}>
        <h1 style={{ fontSize: "1.6rem" }}>Criar conta</h1>
        <p className="muted">Uma conta individual, sincronizada entre seus aparelhos.</p>
      </div>
      {state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <TextField
        label="Como quer ser chamado(a)?"
        name="name"
        autoComplete="given-name"
        required
        maxLength={80}
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
      />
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
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="Mínimo de 8 caracteres, com letras e números."
        error={state.fieldErrors?.password}
      />
      <TextField
        label="Confirme a senha"
        name="confirm"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors?.confirm}
      />
      <label className="check">
        <input type="checkbox" name="terms" required />
        <span>
          Entendo que esta é uma <strong>versão beta privada</strong> e li o{" "}
          <Link href="/privacidade">aviso de privacidade da beta</Link>.
        </span>
      </label>
      {state.fieldErrors?.terms ? <span className="field-error">{state.fieldErrors.terms[0]}</span> : null}
      <SubmitButton className="btn btn-primary btn-block" pendingLabel="Criando conta…">
        Criar conta
      </SubmitButton>
      <p className="auth-foot">
        Já tem conta? <Link href="/entrar">Entrar</Link>
      </p>
    </form>
  );
}
