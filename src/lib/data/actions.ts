import "server-only";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { DataError, actionContext, type Db } from "./server";
import type { SessionUser } from "@/lib/auth/session";

/**
 * Envolve uma Server Action: verifica sessão no servidor, valida a entrada
 * com zod e traduz erros. O user_id NUNCA vem do formulário.
 */
export async function runAction<S extends z.ZodType>(
  schema: S,
  input: unknown,
  fn: (ctx: { db: Db; user: SessionUser; data: z.infer<S> }) => Promise<string | void>,
  values?: Record<string, string>,
): Promise<ActionState> {
  // Valores digitados voltam ao formulário em caso de erro (o React 19 limpa o
  // formulário depois da ação; sem isso o usuário perderia o que digitou).
  values ??= echoValues(input);
  const ctx = await actionContext();
  if (!ctx) return { ok: false, message: "Sua sessão expirou. Entre novamente.", values };
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]>,
      values,
    };
  }
  try {
    const message = await fn({ ...ctx, data: parsed.data });
    return { ok: true, message: message ?? "Salvo." };
  } catch (e) {
    if (e instanceof DataError) return { ok: false, message: e.userMessage, values };
    console.error("[ação] erro inesperado", e instanceof Error ? e.name : typeof e);
    return { ok: false, message: "Algo deu errado. Tente novamente.", values };
  }
}

function echoValues(input: unknown): Record<string, string> | undefined {
  if (!input || typeof input !== "object") return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (typeof v === "string" && !/senha|password/i.test(k)) out[k] = v.slice(0, 5000);
  }
  return out;
}

/** Converte FormData em objeto simples (campos repetidos viram array). */
export function formToObject(formData: FormData): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v !== "string" || k.startsWith("$ACTION")) continue;
    const prev = out[k];
    if (prev === undefined) out[k] = v;
    else out[k] = Array.isArray(prev) ? [...prev, v] : [prev, v];
  }
  return out;
}

export const uuid = z.string().uuid("Identificador inválido.");
export const optionalUuid = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .pipe(z.string().uuid().nullable());
export const optionalText = (max: number) =>
  z
    .string()
    .max(max, `Use no máximo ${max} caracteres.`)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null));
export const requiredText = (max: number, message = "Campo obrigatório.") =>
  z.string({ error: message }).trim().min(1, message).max(max, `Use no máximo ${max} caracteres.`);
