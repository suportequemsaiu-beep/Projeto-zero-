import { describe, expect, it } from "vitest";
import { centsToDecimal, centsToInput, decimalToCents, formatBRL, parseBRL, percentOf, sumCents } from "../money";

describe("parseBRL", () => {
  it.each([
    ["1.234,56", 123456],
    ["1234,56", 123456],
    ["1234,5", 123450],
    ["R$ 12", 1200],
    ["r$12,00", 1200],
    ["0,01", 1],
    [",50", 50],
    ["12.50", 1250],
    ["1.234", 123400],
    ["1.234.567,89", 123456789],
    ["1,234.56", 123456],
    ["  99  ", 9900],
  ])("%s → %d centavos", (input, cents) => {
    expect(parseBRL(input)).toBe(cents);
  });

  it.each(["", "abc", "-10", "1,234,56", "12,345", "1.2.3", "1e5", "10,999"])("rejeita %s", (input) => {
    expect(parseBRL(input)).toBeNull();
  });
});

describe("conversões sem erro de ponto flutuante", () => {
  it("0,1 + 0,2 é exatamente 0,30", () => {
    expect(sumCents([parseBRL("0,10")!, parseBRL("0,20")!])).toBe(30);
  });
  it("decimal do banco → centavos", () => {
    expect(decimalToCents("1234.56")).toBe(123456);
    expect(decimalToCents("0.29")).toBe(29);
    expect(decimalToCents(0.29)).toBe(29);
    expect(decimalToCents("-10.5")).toBe(-1050);
    expect(decimalToCents("7")).toBe(700);
    expect(decimalToCents("7.100")).toBe(710);
    expect(() => decimalToCents("1.005")).toThrow();
  });
  it("centavos → decimal / campo", () => {
    expect(centsToDecimal(123456)).toBe("1234.56");
    expect(centsToDecimal(5)).toBe("0.05");
    expect(centsToDecimal(-5)).toBe("-0.05");
    expect(centsToInput(123456)).toBe("1234,56");
  });
  it("ida e volta preserva valor", () => {
    for (const c of [0, 1, 99, 100, 123456, 999999999]) expect(decimalToCents(centsToDecimal(c))).toBe(c);
  });
});

describe("formatBRL", () => {
  it("formata em reais", () => {
    expect(formatBRL(123456)).toBe("R$ 1.234,56");
    expect(formatBRL(-500)).toBe("-R$ 5,00");
    expect(formatBRL(500, { signed: true })).toBe("+R$ 5,00");
  });
});

describe("percentOf", () => {
  it("limita e arredonda", () => {
    expect(percentOf(50, 200)).toBe(25);
    expect(percentOf(300, 200)).toBe(150);
    expect(percentOf(1, 0)).toBe(0);
  });
});
