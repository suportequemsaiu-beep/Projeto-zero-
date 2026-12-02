/**
 * Datas do calendário.
 *
 * Datas "de dia" (prazo de tarefa, data de lançamento) circulam como string
 * ISO "YYYY-MM-DD", sem fuso, para não "pular" de dia na conversão. Instantes
 * (início de compromisso) são ISO com fuso e exibidos no fuso do usuário
 * (padrão America/Sao_Paulo — Documento Mestre §11.1).
 */

export type DateOnly = string; // "YYYY-MM-DD"

export const DEFAULT_TZ = "America/Sao_Paulo";

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isDateOnly(s: unknown): s is DateOnly {
  if (typeof s !== "string") return false;
  const m = DATE_RE.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

function parts(d: DateOnly): [number, number, number] {
  const m = DATE_RE.exec(d);
  if (!m) throw new Error(`Data inválida: ${d}`);
  return [+m[1], +m[2], +m[3]];
}

function fromUTC(date: Date): DateOnly {
  return date.toISOString().slice(0, 10);
}

export function toUTCDate(d: DateOnly): Date {
  const [y, m, day] = parts(d);
  return new Date(Date.UTC(y, m - 1, day));
}

export function addDays(d: DateOnly, n: number): DateOnly {
  const date = toUTCDate(d);
  date.setUTCDate(date.getUTCDate() + n);
  return fromUTC(date);
}

/** Soma meses preservando o dia quando possível (31/jan + 1 mês = 28/29 fev). */
export function addMonths(d: DateOnly, n: number): DateOnly {
  const [y, m, day] = parts(d);
  const target = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return fromUTC(target);
}

export function compareDates(a: DateOnly, b: DateOnly): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function diffDays(a: DateOnly, b: DateOnly): number {
  return Math.round((toUTCDate(a).getTime() - toUTCDate(b).getTime()) / 86_400_000);
}

/** 0 = domingo … 6 = sábado. */
export function weekday(d: DateOnly): number {
  return toUTCDate(d).getUTCDay();
}

export function startOfMonth(d: DateOnly): DateOnly {
  return `${d.slice(0, 7)}-01`;
}

export function endOfMonth(d: DateOnly): DateOnly {
  return addDays(addMonths(startOfMonth(d), 1), -1);
}

/**
 * Primeiro dia da semana (0 = domingo … 6 = sábado), como em
 * public.user_preferences.week_starts_on. O padrão do banco é 1 (segunda).
 */
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const DEFAULT_WEEK_START: WeekStart = 1;

/** Normaliza o valor vindo do banco; qualquer coisa fora de 0–6 vira o padrão. */
export function toWeekStart(v: unknown): WeekStart {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 6 ? (v as WeekStart) : DEFAULT_WEEK_START;
}

/** Início da semana que contém `d`, para a semana começando em `weekStartsOn`. */
export function startOfWeek(d: DateOnly, weekStartsOn: WeekStart): DateOnly {
  return addDays(d, -((weekday(d) - weekStartsOn + 7) % 7));
}

/** Índices dos dias (0 = domingo) na ordem de exibição da semana. */
export function weekdayOrder(weekStartsOn: WeekStart): number[] {
  return Array.from({ length: 7 }, (_, i) => (weekStartsOn + i) % 7);
}

/** Hoje no fuso informado. */
export function todayIn(tz: string = DEFAULT_TZ, now: Date = new Date()): DateOnly {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
  return fmt.format(now);
}

/** Data (no fuso) de um instante ISO. */
export function dateOfInstant(iso: string, tz: string = DEFAULT_TZ): DateOnly {
  return todayIn(tz, new Date(iso));
}

/** "HH:MM" de um instante, no fuso. */
export function timeOfInstant(iso: string, tz: string = DEFAULT_TZ): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(
    new Date(iso),
  );
}

/**
 * Converte data + hora locais (no fuso do usuário) para um instante ISO UTC.
 * Resolve o deslocamento do fuso naquela data (inclui eventual horário de verão).
 */
export function localToInstant(date: DateOnly, time: string, tz: string = DEFAULT_TZ): string {
  const [y, m, d] = parts(date);
  const tm = /^(\d{2}):(\d{2})$/.exec(time);
  if (!tm) throw new Error(`Hora inválida: ${time}`);
  const guess = Date.UTC(y, m - 1, d, +tm[1], +tm[2]);
  const offset = tzOffsetMinutes(new Date(guess), tz);
  let instant = guess - offset * 60_000;
  // Segunda passada para fronteiras de mudança de fuso.
  const offset2 = tzOffsetMinutes(new Date(instant), tz);
  if (offset2 !== offset) instant = guess - offset2 * 60_000;
  return new Date(instant).toISOString();
}

function tzOffsetMinutes(at: Date, tz: string): number {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
    .formatToParts(at)
    .reduce<Record<string, string>>((acc, x) => ((acc[x.type] = x.value), acc), {});
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((asUTC - at.getTime()) / 60_000);
}

export const WEEKDAYS_LONG = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
export const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const WEEKDAYS_LETTER = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** "segunda-feira, 1 de dezembro" */
export function formatLongDate(d: DateOnly, withYear = false): string {
  const [y, m, day] = parts(d);
  return `${WEEKDAYS_LONG[weekday(d)]}, ${day} de ${MONTHS[m - 1]}${withYear ? ` de ${y}` : ""}`;
}

/** "1 dez" */
export function formatShortDate(d: DateOnly, today?: DateOnly): string {
  if (today) {
    const diff = diffDays(d, today);
    if (diff === 0) return "hoje";
    if (diff === 1) return "amanhã";
    if (diff === -1) return "ontem";
  }
  const [y, m, day] = parts(d);
  const base = `${day} ${MONTHS[m - 1].slice(0, 3)}`;
  return today && today.slice(0, 4) !== String(y) ? `${base} ${y}` : base;
}

/** "dezembro de 2026" */
export function formatMonthYear(d: DateOnly): string {
  const [y, m] = parts(d);
  return `${MONTHS[m - 1]} de ${y}`;
}

/** Grade mensal (semanas de domingo a sábado) cobrindo o mês inteiro. */
export function monthGrid(anyDayInMonth: DateOnly, weekStartsOn: WeekStart): DateOnly[][] {
  const first = startOfMonth(anyDayInMonth);
  const last = endOfMonth(anyDayInMonth);
  const weeks: DateOnly[][] = [];
  let cursor = startOfWeek(first, weekStartsOn);
  while (compareDates(cursor, last) <= 0) {
    const week: DateOnly[] = [];
    for (let i = 0; i < 7; i++) week.push(addDays(cursor, i));
    weeks.push(week);
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

export function greeting(now: Date = new Date(), tz: string = DEFAULT_TZ): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", hourCycle: "h23" }).format(now),
  );
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}
