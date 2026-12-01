"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/env";
import { safeNextPath } from "@/lib/routes";
import type { ActionState } from "@/lib/action-state";
import { formValues } from "@/lib/action-state";
import { authErrorMessage } from "./errors";
import { resetRequestSchema, signInSchema, signUpSchema, updatePasswordSchema } from "./schemas";

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  const values = formValues(formData, ["email"]);
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: authErrorMessage(error), values };

  redirect(safeNextPath(formData.get("next")));
}

export async function signUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  const values = formValues(formData, ["name", "email"]);
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/inicio`,
      data: { display_name: parsed.data.name, full_name: parsed.data.name },
    },
  });
  if (error) return { ok: false, message: authErrorMessage(error), values };

  // Com confirmação de e-mail ativa, não há sessão até o usuário clicar no link.
  if (!data.session) {
    return {
      ok: true,
      message: "Conta criada! Enviamos um link de confirmação para o seu e-mail. Abra-o para entrar.",
    };
  }
  redirect("/inicio?bem-vindo=1");
}

export async function requestPasswordResetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetRequestSchema.safeParse(Object.fromEntries(formData));
  const values = formValues(formData, ["email"]);
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/auth/nova-senha`,
  });
  // Resposta idêntica exista ou não a conta (evita enumeração de e-mails),
  // exceto limite de envio, que o usuário precisa saber.
  if (error && (error.status === 429 || error.code?.startsWith("over_"))) {
    return { ok: false, message: authErrorMessage(error), values };
  }
  return {
    ok: true,
    message: "Se houver uma conta com esse e-mail, você receberá um link para criar uma nova senha.",
  };
}

export async function updatePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = updatePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { ok: false, message: "Sua sessão expirou. Solicite um novo link." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: authErrorMessage(error) };
  return { ok: true, message: "Senha atualizada com sucesso." };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  // scope "local": encerra apenas este aparelho.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/entrar?saiu=1");
}

export async function signOutEverywhereAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/entrar?saiu=1");
}
