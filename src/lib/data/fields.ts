import { z } from "zod";

/** Campos de formulário reutilizáveis (validação no servidor). */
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
