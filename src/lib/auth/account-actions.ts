"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import { authErrorMessage } from "./errors";
import { newPasswordSchema } from "./schemas";

const profileSchema = z.object({
  name: z.string().trim().min(1, "Informe um nome.").max(80, "Nome muito longo."),
});

export async function updateDisplayNameAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { ok: false, message: "Sua sessão expirou. Entre novamente." };
  const { error } = await supabase.auth.updateUser({
    data: { display_name: parsed.data.name, full_name: parsed.data.name },
  });
  if (error) return { ok: false, message: authErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Nome atualizado." };
}

const changePasswordSchema = z
  .object({ current: z.string().min(1, "Informe a senha atual."), password: newPasswordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "As senhas não coincidem.",
    // Valida mesmo quando outros campos falharam, para mostrar todos os erros de uma vez.
    when: (ctx) => typeof (ctx.value as { confirm?: unknown })?.confirm === "string",
  });

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email;
  if (!data?.claims?.sub || typeof email !== "string") return { ok: false, message: "Sua sessão expirou. Entre novamente." };

  // Confirma a senha atual antes de trocar (protege sessão esquecida aberta).
  const check = await supabase.auth.signInWithPassword({ email, password: parsed.data.current });
  if (check.error) return { ok: false, fieldErrors: { current: ["Senha atual incorreta."] } };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: authErrorMessage(error) };
  return { ok: true, message: "Senha alterada." };
}
