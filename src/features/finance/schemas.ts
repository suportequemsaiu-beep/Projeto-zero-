import { z } from "zod";
import { optionalText, requiredText } from "@/lib/data/fields";
import { isDateOnly } from "@/lib/dates";
import { parseBRL } from "@/lib/money";
import { TX_KINDS } from "./types";

/** "1.234,56" → centavos (> 0). */
export const money = (msg = "Informe um valor válido, maior que zero.") =>
  z
    .string({ error: msg })
    .transform((v, ctx) => {
      const c = parseBRL(v);
      if (c === null || c <= 0) {
        ctx.addIssue({ code: "custom", message: msg });
        return z.NEVER;
      }
      return c;
    });

/** Aceita negativo com "-" na frente (saldo inicial no vermelho). */
export const signedMoney = z
  .string()
  .optional()
  .transform((v, ctx) => {
    const s = (v ?? "").trim();
    if (!s) return 0;
    const neg = s.startsWith("-");
    const c = parseBRL(neg ? s.slice(1) : s);
    if (c === null) {
      ctx.addIssue({ code: "custom", message: "Valor inválido." });
      return z.NEVER;
    }
    return neg ? -c : c;
  });

export const optionalMoney = z
  .string()
  .optional()
  .transform((v, ctx) => {
    if (!v?.trim()) return null;
    const c = parseBRL(v);
    if (c === null) {
      ctx.addIssue({ code: "custom", message: "Valor inválido." });
      return z.NEVER;
    }
    return c;
  });

export const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .pipe(z.string().uuid("Seleção inválida.").nullable());
export const dayOfMonth = z
  .string()
  .optional()
  .transform((v) => (v ? Number(v) : null))
  .pipe(z.number().int().min(1, "Dia entre 1 e 31.").max(31, "Dia entre 1 e 31.").nullable());
export const dateField = (msg = "Informe a data.") => z.string({ error: msg }).refine(isDateOnly, msg);

export const txSchema = z
  .object({
    kind: z.enum(TX_KINDS),
    amount: money(),
    description: requiredText(160, "Descreva o lançamento."),
    occurredOn: dateField(),
    pending: z
      .string()
      .optional()
      .transform((v) => v === "on"),
    /** Despesa: "a:<conta>" ou "c:<cartão>". */
    source: z.string().optional(),
    accountId: optionalId,
    destinationAccountId: optionalId,
    cardId: optionalId,
    categoryId: optionalId,
    notes: optionalText(2000),
  })
  .transform((v, ctx) => {
    let accountId = v.accountId;
    let cardId = v.cardId;
    if (v.kind === "expense") {
      const m = /^(a|c):([0-9a-f-]{36})$/i.exec(v.source ?? "");
      if (!m) {
        ctx.addIssue({ code: "custom", path: ["source"], message: "Escolha a conta ou o cartão." });
        return z.NEVER;
      }
      accountId = m[1] === "a" ? m[2] : null;
      cardId = m[1] === "c" ? m[2] : null;
    }
    if ((v.kind === "income" || v.kind === "transfer" || v.kind === "card_payment") && !accountId) {
      ctx.addIssue({ code: "custom", path: ["accountId"], message: v.kind === "transfer" ? "Escolha a conta de origem." : "Escolha a conta." });
      return z.NEVER;
    }
    if (v.kind === "transfer" && (!v.destinationAccountId || v.destinationAccountId === accountId)) {
      ctx.addIssue({ code: "custom", path: ["destinationAccountId"], message: "Escolha uma conta de destino diferente da origem." });
      return z.NEVER;
    }
    if (v.kind === "card_payment" && !cardId) {
      ctx.addIssue({ code: "custom", path: ["cardId"], message: "Escolha o cartão." });
      return z.NEVER;
    }
    const usesCategory = v.kind === "income" || v.kind === "expense";
    return {
      kind: v.kind,
      amount: v.amount,
      description: v.description,
      occurredOn: v.occurredOn,
      // Compra no cartão não tem "pendente" (a dívida fica no cartão).
      status: v.pending && !(v.kind === "expense" && cardId) && usesCategory ? ("pending" as const) : ("settled" as const),
      accountId: v.kind === "expense" && cardId ? null : accountId,
      destinationAccountId: v.kind === "transfer" ? v.destinationAccountId : null,
      cardId: v.kind === "expense" || v.kind === "card_payment" ? cardId : null,
      categoryId: usesCategory ? v.categoryId : null,
      notes: v.notes,
    };
  });

