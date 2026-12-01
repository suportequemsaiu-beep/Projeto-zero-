import { z } from "zod";

export const emailSchema = z
  .string({ error: "Informe seu e-mail." })
  .trim()
  .toLowerCase()
  .min(1, "Informe seu e-mail.")
  .max(254, "E-mail muito longo.")
  .email("E-mail inválido.");

export const newPasswordSchema = z
  .string({ error: "Informe uma senha." })
  .min(8, "Use pelo menos 8 caracteres.")
  .max(72, "Use no máximo 72 caracteres.")
  .refine((v) => /[A-Za-zÀ-ÿ]/.test(v) && /\d/.test(v), "Misture letras e números.");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe sua senha.").max(200),
});

export const signUpSchema = z
  .object({
    name: z.string().trim().min(1, "Informe como quer ser chamado(a).").max(80, "Nome muito longo."),
    email: emailSchema,
    password: newPasswordSchema,
    confirm: z.string(),
    terms: z.literal("on", { error: "É preciso aceitar para continuar." }),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "As senhas não coincidem.",
    // Valida mesmo quando outros campos falharam, para mostrar todos os erros de uma vez.
    when: (ctx) => typeof (ctx.value as { confirm?: unknown })?.confirm === "string",
  });

export const resetRequestSchema = z.object({ email: emailSchema });

export const updatePasswordSchema = z
  .object({ password: newPasswordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "As senhas não coincidem.",
    // Valida mesmo quando outros campos falharam, para mostrar todos os erros de uma vez.
    when: (ctx) => typeof (ctx.value as { confirm?: unknown })?.confirm === "string",
  });
