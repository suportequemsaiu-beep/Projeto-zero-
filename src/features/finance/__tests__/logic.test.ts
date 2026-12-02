import { describe, expect, it } from "vitest";
import { accountBalance, cardOutstanding, expensesByCategory, monthSummary } from "../logic";
import type { Transaction } from "../types";

let n = 0;
function tx(p: Partial<Transaction>): Transaction {
  return {
    id: String(++n),
    kind: "expense",
    amount: 100,
    description: "x",
    occurredOn: "2026-12-01",
    status: "settled",
    accountId: null,
    destinationAccountId: null,
    cardId: null,
    categoryId: null,
    notes: null,
    ...p,
  };
}

const A = "conta-a";
const B = "conta-b";
const C = "cartao";

describe("finanças — sem dupla contagem", () => {
  const txs = [
    tx({ kind: "income", amount: 500000, accountId: A, categoryId: "sal" }), // +5.000,00
    tx({ kind: "expense", amount: 12345, accountId: A, categoryId: "mercado" }), // -123,45 conta
    tx({ kind: "expense", amount: 30000, cardId: C, categoryId: "mercado" }), // compra cartão 300,00
    tx({ kind: "expense", amount: 9990, cardId: C, categoryId: "lazer" }), // compra cartão 99,90
    tx({ kind: "card_payment", amount: 30000, accountId: A, cardId: C }), // paga 300,00 da fatura
    tx({ kind: "transfer", amount: 100000, accountId: A, destinationAccountId: B }), // A → B 1.000,00
    tx({ kind: "expense", amount: 5000, accountId: A, status: "pending", categoryId: "lazer" }), // a pagar
  ];

  it("saldo das contas", () => {
    // 1.000 + 5.000 − 123,45 − 300 (fatura) − 1.000 (transf.) = 4.576,55
    expect(accountBalance(100000, txs, A)).toBe(457655);
    expect(accountBalance(100000, txs, A, { includePending: true })).toBe(452655);
    expect(accountBalance(0, txs, B)).toBe(100000);
  });

  it("dívida do cartão = compras − pagamentos", () => {
    expect(cardOutstanding(txs, C)).toBe(9990);
  });

  it("resumo do mês conta a compra no cartão uma única vez e ignora fatura e transferência", () => {
    const s = monthSummary(txs);
    expect(s.income).toBe(500000);
    expect(s.expense).toBe(12345 + 30000 + 9990 + 5000);
    expect(s.result).toBe(500000 - 57335);
    expect(s.pendingExpense).toBe(5000);
  });

  it("despesas por categoria", () => {
    expect(expensesByCategory(txs)).toEqual([
      { categoryId: "mercado", total: 42345 },
      { categoryId: "lazer", total: 14990 },
    ]);
  });

  it("precisão: soma de muitos centavos não acumula erro", () => {
    const many = Array.from({ length: 1000 }, () => tx({ kind: "income", amount: 10, accountId: A })); // 1000 × R$ 0,10
    expect(accountBalance(0, many, A)).toBe(10000);
  });
});
