import { describe, expect, it } from "vitest";
import { z } from "zod";
import { signedMoney, txSchema } from "../schemas";

const ACC = "11111111-1111-4111-8111-111111111111";
const ACC2 = "22222222-2222-4222-8222-222222222222";
const CARD = "33333333-3333-4333-8333-333333333333";
const CAT = "44444444-4444-4444-8444-444444444444";

const base = { amount: "1.234,56", description: "Mercado", occurredOn: "2026-12-01" };

describe("finanças — validação de lançamentos", () => {
  it("despesa na conta e no cartão", () => {
    expect(txSchema.parse({ ...base, kind: "expense", source: `a:${ACC}`, categoryId: CAT })).toMatchObject({
      amount: 123456,
      accountId: ACC,
      cardId: null,
      categoryId: CAT,
      status: "settled",
    });
    const card = txSchema.parse({ ...base, kind: "expense", source: `c:${CARD}`, pending: "on" });
    expect(card).toMatchObject({ accountId: null, cardId: CARD, status: "settled" }); // cartão nunca "pendente"
  });

  it("exige origem válida e valor positivo", () => {
    const r = txSchema.safeParse({ ...base, kind: "expense", source: "x" });
    expect(r.success).toBe(false);
    expect(z.flattenError(r.error!).fieldErrors).toHaveProperty("source");
    const zero = txSchema.safeParse({ ...base, amount: "0,00", kind: "income", accountId: ACC });
    expect(z.flattenError(zero.error!).fieldErrors).toHaveProperty("amount");
  });

  it("transferência precisa de contas diferentes e limpa categoria", () => {
    expect(txSchema.safeParse({ ...base, kind: "transfer", accountId: ACC, destinationAccountId: ACC }).success).toBe(false);
    expect(txSchema.parse({ ...base, kind: "transfer", accountId: ACC, destinationAccountId: ACC2, categoryId: CAT, pending: "on" })).toMatchObject({
      categoryId: null,
      cardId: null,
      status: "settled",
    });
  });

  it("pagamento de fatura precisa de conta e cartão, sem categoria", () => {
    expect(txSchema.safeParse({ ...base, kind: "card_payment", accountId: ACC }).success).toBe(false);
    expect(txSchema.parse({ ...base, kind: "card_payment", accountId: ACC, cardId: CARD, categoryId: CAT })).toMatchObject({
      accountId: ACC,
      cardId: CARD,
      categoryId: null,
    });
  });

  it("saldo inicial aceita negativo", () => {
    expect(signedMoney.parse("-150,00")).toBe(-15000);
    expect(signedMoney.parse("")).toBe(0);
    expect(signedMoney.safeParse("abc").success).toBe(false);
  });

  it("edição: id + lançamento juntos", () => {
    const s = z.intersection(z.object({ id: z.string().uuid() }), txSchema);
    expect(s.parse({ ...base, id: ACC, kind: "income", accountId: ACC2 })).toMatchObject({ id: ACC, accountId: ACC2, amount: 123456 });
  });
});
