/**
 * Dinheiro em BRL.
 *
 * Regra do Documento Mestre §9.1: valores monetários nunca em ponto flutuante
 * binário. No app, todo valor circula como inteiro de CENTAVOS (number inteiro
 * seguro até ±90 trilhões de reais). Para o banco (numeric), enviamos string
 * decimal ("1234.56"), que o PostgREST converte sem perda.
 */

export type Cents = number;

const MAX_CENTS = 99_999_999_999_99; // R$ 99.999.999.999,99 — limite de digitação

function assertCents(c: number): void {
  if (!Number.isSafeInteger(c)) throw new Error(`Valor em centavos inválido: ${c}`);
}

/**
 * Lê o que o usuário digitou ("1.234,56", "1234,5", "R$ 12", "12.50") e
 * devolve centavos, ou null se inválido. Aceita só valores ≥ 0; o sinal vem do
 * tipo do lançamento (receita/despesa), não do campo.
 */
export function parseBRL(input: string): Cents | null {
  const s = input.trim().replace(/^R\$\s*/i, "").replace(/\s/g, "");
  if (!s) return null;
  if (/[^0-9.,]/.test(s)) return null;

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  let intPart: string;
  let fracPart = "";

  if (lastComma >= 0 && lastDot >= 0) {
    // O separador que aparece por último é o decimal.
    const decSep = lastComma > lastDot ? "," : ".";
    const thouSep = decSep === "," ? "." : ",";
    const [i, f, ...rest] = s.split(decSep);
    if (rest.length) return null;
    if (!/^\d{1,3}(\.\d{3})*$|^\d{1,3}(,\d{3})*$|^\d+$/.test(i)) return null;
    intPart = i.split(thouSep).join("");
    fracPart = f;
  } else if (lastComma >= 0) {
    // Só vírgula: decimal pt-BR.
    const parts = s.split(",");
    if (parts.length !== 2) return null;
    [intPart, fracPart] = parts;
  } else if (lastDot >= 0) {
    // Só ponto: "1.234" (milhar) ou "12.50" (decimal com 1-2 casas).
    const parts = s.split(".");
    const last = parts[parts.length - 1];
    if (parts.length === 2 && last.length > 0 && last.length <= 2) {
      [intPart, fracPart] = parts;
    } else if (parts.slice(1).every((p) => p.length === 3)) {
      intPart = parts.join("");
    } else {
      return null;
    }
  } else {
    intPart = s;
  }

  if (intPart === "") intPart = "0";
  if (!/^\d+$/.test(intPart) || !/^\d{0,2}$/.test(fracPart)) return null;
  const cents = Number(intPart) * 100 + Number((fracPart + "00").slice(0, 2));
  if (!Number.isSafeInteger(cents) || cents > MAX_CENTS) return null;
  return cents;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Formata centavos como "R$ 1.234,56" (negativos como "-R$ 1.234,56"). */
export function formatBRL(cents: Cents, opts: { signed?: boolean } = {}): string {
  assertCents(cents);
  const text = brl.format(cents / 100).replace(/ /g, " ");
  if (opts.signed && cents > 0) return `+${text}`;
  return text;
}

/** Valor para preencher um campo de edição: "1234,56". */
export function centsToInput(cents: Cents): string {
  assertCents(cents);
  const neg = cents < 0;
  const abs = Math.abs(cents);
  return `${neg ? "-" : ""}${Math.trunc(abs / 100)},${String(abs % 100).padStart(2, "0")}`;
}

/** Centavos → string decimal para o banco: 123456 → "1234.56". */
export function centsToDecimal(cents: Cents): string {
  assertCents(cents);
  const neg = cents < 0;
  const abs = Math.abs(cents);
  return `${neg ? "-" : ""}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/**
 * Valor numeric vindo do banco (string ou number) → centavos, sem erro de
 * arredondamento binário. Rejeita mais de 2 casas decimais significativas.
 */
export function decimalToCents(value: string | number | null | undefined): Cents {
  if (value === null || value === undefined) return 0;
  const s = typeof value === "number" ? value.toFixed(2) : value.trim();
  const m = /^(-)?(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) throw new Error(`Valor decimal inválido: ${value}`);
  const frac = (m[3] ?? "").padEnd(2, "0");
  if (/[1-9]/.test(frac.slice(2))) throw new Error(`Mais de 2 casas decimais: ${value}`);
  const cents = Number(m[2]) * 100 + Number(frac.slice(0, 2));
  return m[1] ? -cents : cents;
}

/** Soma exata de centavos. */
export function sumCents(values: readonly Cents[]): Cents {
  let total = 0;
  for (const v of values) {
    assertCents(v);
    total += v;
  }
  assertCents(total);
  return total;
}

/** Percentual inteiro (0–999) de `part` sobre `whole`, para barras de progresso. */
export function percentOf(part: Cents, whole: Cents): number {
  if (whole <= 0) return 0;
  return Math.max(0, Math.min(999, Math.round((part / whole) * 100)));
}
