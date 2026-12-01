"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction } from "@/lib/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(signInAction, initialActionState);
  return (
    <form action={action} className="card stack" noValidate>
      <div className="stack" style={{ ["--gap" as string]: "0.25rem" }}>
        <h1 style={{ fontSize: "1.6rem" }}>Entrar</h1>
        <p className="muted">Acesse seu planner em qualquer aparelho.</p>
      </div>
      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <input type="hidden" name="next" value={next ?? ""} />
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
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />
      <SubmitButton className="btn btn-primary btn-block" pendingLabel="Entrando…">
        Entrar
      </SubmitButton>
      <div className="row-between" style={{ fontSize: "0.92rem" }}>
        <Link href="/recuperar-senha">Esqueci minha senha</Link>
        <Link href="/cadastro">Criar conta</Link>
      </div>
    </form>
  );
}
