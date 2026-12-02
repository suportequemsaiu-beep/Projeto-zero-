import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  dateOfInstant,
  DEFAULT_WEEK_START,
  diffDays,
  endOfMonth,
  formatLongDate,
  formatShortDate,
  isDateOnly,
  localToInstant,
  monthGrid,
  startOfMonth,
  startOfWeek,
  timeOfInstant,
  todayIn,
  toWeekStart,
  weekday,
  weekdayOrder,
} from "../dates";

describe("datas de calendário", () => {
  it("valida datas reais", () => {
    expect(isDateOnly("2026-02-28")).toBe(true);
    expect(isDateOnly("2026-02-29")).toBe(false);
    expect(isDateOnly("2028-02-29")).toBe(true);
    expect(isDateOnly("2026-13-01")).toBe(false);
  });
  it("soma dias atravessando mês e ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("soma meses sem pular para o mês seguinte", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
  });
  it("fim do mês e diferença de dias", () => {
    expect(endOfMonth("2026-02-10")).toBe("2026-02-28");
    expect(diffDays("2026-12-25", "2026-12-01")).toBe(24);
  });
  it("início da semana: segunda (padrão do banco) e domingo", () => {
    expect(DEFAULT_WEEK_START).toBe(1);
    // 29/11/2026 é domingo; 30/11 segunda; 03/12 quinta; 05/12 sábado.
    expect(startOfWeek("2026-12-03", 1)).toBe("2026-11-30");
    expect(startOfWeek("2026-11-30", 1)).toBe("2026-11-30");
    expect(startOfWeek("2026-11-29", 1)).toBe("2026-11-23"); // domingo é o último dia da semana
    expect(startOfWeek("2026-12-03", 0)).toBe("2026-11-29");
    expect(startOfWeek("2026-11-29", 0)).toBe("2026-11-29");
    expect(startOfWeek("2026-12-05", 0)).toBe("2026-11-29");
    // Virada de ano: 01/01/2027 é sexta.
    expect(startOfWeek("2027-01-01", 1)).toBe("2026-12-28");
    expect(startOfWeek("2027-01-01", 0)).toBe("2026-12-27");
    // Qualquer outro dia (o banco aceita 0–6).
    expect(startOfWeek("2026-12-03", 6)).toBe("2026-11-28");
  });
  it("normaliza week_starts_on", () => {
    expect(toWeekStart(0)).toBe(0);
    expect(toWeekStart(6)).toBe(6);
    expect(toWeekStart(7)).toBe(1);
    expect(toWeekStart(-1)).toBe(1);
    expect(toWeekStart(1.5)).toBe(1);
    expect(toWeekStart(null)).toBe(1);
    expect(toWeekStart("0")).toBe(1);
  });
  it("ordem dos dias da semana", () => {
    expect(weekdayOrder(1)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(weekdayOrder(0)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
  it("grade do mês cobre semanas completas e alinha ao início da semana", () => {
    for (const ws of [0, 1] as const) {
      for (const month of ["2026-02-10", "2026-03-01", "2026-11-15", "2026-12-15", "2027-01-20", "2028-02-29"]) {
        const grid = monthGrid(month, ws);
        const flat = grid.flat();
        expect(grid.every((w) => w.length === 7)).toBe(true);
        expect(grid.every((w) => weekday(w[0]) === ws)).toBe(true);
        // Dias consecutivos, sem buracos nem repetições.
        flat.forEach((d, i) => i && expect(diffDays(d, flat[i - 1])).toBe(1));
        // Contém o mês inteiro, e nenhuma semana sobra fora dele.
        expect(flat).toContain(startOfMonth(month));
        expect(flat).toContain(endOfMonth(month));
        expect(grid[0].some((d) => d.slice(0, 7) === month.slice(0, 7))).toBe(true);
        expect(grid.at(-1)!.some((d) => d.slice(0, 7) === month.slice(0, 7))).toBe(true);
      }
    }
    const mon = monthGrid("2026-12-15", 1);
    expect(mon[0][0]).toBe("2026-11-30");
    expect(mon.at(-1)!.at(-1)).toBe("2027-01-03");
    const sun = monthGrid("2026-12-15", 0);
    expect(sun[0][0]).toBe("2026-11-29");
    expect(sun.at(-1)!.at(-1)).toBe("2027-01-02");
    // Novembro/2026 começa num domingo: com semana de segunda, a 1ª linha começa em 26/10.
    expect(monthGrid("2026-11-10", 1)[0][0]).toBe("2026-10-26");
    expect(monthGrid("2026-11-10", 0)[0][0]).toBe("2026-11-01");
  });
  it("formata em português", () => {
    expect(formatLongDate("2026-12-01")).toBe("terça-feira, 1 de dezembro");
    expect(formatShortDate("2026-12-02", "2026-12-01")).toBe("amanhã");
    expect(formatShortDate("2027-01-05", "2026-12-01")).toBe("5 jan 2027");
  });
});

describe("fuso horário (America/Sao_Paulo)", () => {
  it("hoje no fuso, não em UTC", () => {
    // 01:30 UTC de 2 de dezembro ainda é 1º de dezembro em São Paulo (UTC-3).
    expect(todayIn("America/Sao_Paulo", new Date("2026-12-02T01:30:00Z"))).toBe("2026-12-01");
  });
  it("data/hora local ↔ instante", () => {
    const iso = localToInstant("2026-12-01", "14:00", "America/Sao_Paulo");
    expect(iso).toBe("2026-12-01T17:00:00.000Z");
    expect(timeOfInstant(iso, "America/Sao_Paulo")).toBe("14:00");
    expect(dateOfInstant("2026-12-02T02:00:00Z", "America/Sao_Paulo")).toBe("2026-12-01");
  });
  it("funciona com fuso com horário de verão", () => {
    const iso = localToInstant("2026-07-01", "09:00", "Europe/Lisbon");
    expect(iso).toBe("2026-07-01T08:00:00.000Z");
  });
});
