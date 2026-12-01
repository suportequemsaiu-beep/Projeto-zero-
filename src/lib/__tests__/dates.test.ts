import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  dateOfInstant,
  diffDays,
  endOfMonth,
  formatLongDate,
  formatShortDate,
  isDateOnly,
  localToInstant,
  monthGrid,
  startOfWeek,
  timeOfInstant,
  todayIn,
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
  it("fim do mês, semana começando no domingo", () => {
    expect(endOfMonth("2026-02-10")).toBe("2026-02-28");
    expect(startOfWeek("2026-12-03")).toBe("2026-11-29"); // quinta → domingo anterior
    expect(diffDays("2026-12-25", "2026-12-01")).toBe(24);
  });
  it("grade do mês cobre semanas completas", () => {
    const grid = monthGrid("2026-12-15");
    expect(grid[0][0]).toBe("2026-11-29");
    expect(grid.at(-1)!.at(-1)).toBe("2027-01-02");
    expect(grid.every((w) => w.length === 7)).toBe(true);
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
