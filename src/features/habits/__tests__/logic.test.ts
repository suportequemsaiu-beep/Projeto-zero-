import { describe, expect, it } from "vitest";
import { currentStreak, doneInWeek, frequencyText, isScheduledOn, isValueDone, pendingToday } from "../logic";
import type { Habit } from "../types";
import { WEEKDAYS_SHORT } from "@/lib/dates";

function habit(p: Partial<Habit> = {}): Habit {
  return {
    id: "h",
    title: "Ler",
    description: null,
    categoryId: null,
    frequency: "daily",
    weekdays: [],
    timesPerWeek: null,
    intervalDays: null,
    tracking: "check",
    target: null,
    unit: null,
    startsOn: "2026-01-01",
    schedules: [],
    pausedAt: null,
    archivedAt: null,
    createdAt: "2026-01-01T12:00:00Z",
    entries: {},
    ...p,
  };
}

// 2026-12-01 é terça-feira.
const TODAY = "2026-12-01";

describe("hábitos", () => {
  it("previsão por dia da semana", () => {
    const h = habit({ frequency: "custom", weekdays: [1, 3, 5] });
    expect(isScheduledOn(h, "2026-11-30")).toBe(true); // seg
    expect(isScheduledOn(h, TODAY)).toBe(false); // ter
    expect(isScheduledOn(habit(), TODAY)).toBe(true);
  });

  it("quantidade só conta ao atingir a meta", () => {
    const h = habit({ tracking: "quantity", target: 8 });
    expect(isValueDone(h, 7)).toBe(false);
    expect(isValueDone(h, 8)).toBe(true);
    expect(isValueDone(habit(), 1)).toBe(true);
    expect(isValueDone(habit(), 0)).toBe(false);
  });

  it("sequência diária não quebra se hoje ainda não foi feito", () => {
    const h = habit({ entries: { "2026-11-30": 1, "2026-11-29": 1, "2026-11-28": 1 } });
    expect(currentStreak(h, TODAY, 1)).toEqual({ count: 3, unit: "dias" });
    expect(currentStreak({ ...h, entries: { ...h.entries, [TODAY]: 1 } }, TODAY, 1).count).toBe(4);
    expect(currentStreak({ ...h, entries: { [TODAY]: 1, "2026-11-29": 1 } }, TODAY, 1).count).toBe(1);
  });

  it("sequência em dias específicos ignora dias não previstos", () => {
    const h = habit({ frequency: "custom", weekdays: [1, 3, 5], entries: { "2026-11-30": 1, "2026-11-27": 1, "2026-11-25": 1 } });
    expect(currentStreak(h, TODAY, 1).count).toBe(3);
  });

  it("sequência não conta antes do início do hábito", () => {
    const h = habit({ createdAt: "2026-11-29T15:00:00Z", startsOn: "2026-11-29", entries: { "2026-11-30": 1, "2026-11-29": 1, "2026-11-28": 1 } });
    expect(currentStreak(h, TODAY, 1).count).toBe(2);
  });

  it("semanal conta semanas que bateram a meta", () => {
    const h = habit({
      frequency: "weekly",
      timesPerWeek: 2,
      entries: { "2026-11-23": 1, "2026-11-25": 1, "2026-11-16": 1, "2026-11-17": 1, "2026-12-01": 1 },
    });
    expect(doneInWeek(h, TODAY, 1)).toBe(1);
    expect(currentStreak(h, TODAY, 1)).toEqual({ count: 2, unit: "semanas" });
    expect(doneInWeek(h, TODAY, 0)).toBe(1);
    expect(currentStreak(h, TODAY, 0)).toEqual({ count: 2, unit: "semanas" });
  });

  it("semana do hábito semanal segue o início da semana do usuário", () => {
    // Domingo 29/11 e segunda 30/11: na semana de domingo, os dois caem juntos;
    // na semana de segunda, o domingo pertence à semana anterior.
    const h = habit({ frequency: "weekly", timesPerWeek: 2, entries: { "2026-11-29": 1, "2026-11-30": 1 } });
    expect(doneInWeek(h, TODAY, 0)).toBe(2);
    expect(currentStreak(h, TODAY, 0)).toEqual({ count: 1, unit: "semanas" });
    expect(doneInWeek(h, TODAY, 1)).toBe(1);
    expect(currentStreak(h, TODAY, 1)).toEqual({ count: 0, unit: "semanas" });
    expect(pendingToday([h], TODAY, 0)).toEqual([]);
    expect(pendingToday([h], TODAY, 1).map((x) => x.id)).toEqual(["h"]);
  });

  it("dias específicos aparecem na ordem da semana do usuário", () => {
    const h = habit({ frequency: "custom", weekdays: [0, 3, 1] });
    expect(frequencyText(h, WEEKDAYS_SHORT, 1)).toBe("seg, qua, dom");
    expect(frequencyText(h, WEEKDAYS_SHORT, 0)).toBe("dom, seg, qua");
  });

  it("texto de frequência e pendentes de hoje", () => {
    expect(frequencyText(habit({ frequency: "custom", weekdays: [5, 1] }), WEEKDAYS_SHORT)).toBe("seg, sex");
    expect(frequencyText(habit({ frequency: "weekly", timesPerWeek: 3 }), WEEKDAYS_SHORT)).toBe("3× por semana");
    const list = [habit({ id: "a" }), habit({ id: "b", entries: { [TODAY]: 1 } }), habit({ id: "c", pausedAt: "x" })];
    expect(pendingToday(list, TODAY, 1).map((h) => h.id)).toEqual(["a"]);
  });

  it("a cada N dias conta a partir do início da programação", () => {
    const h = habit({
      frequency: "interval",
      intervalDays: 3,
      schedules: [
        { id: "s1", from: "2026-11-01", until: null, frequency: "interval", weekdays: [], timesPerWeek: null, intervalDays: 3, target: null, unit: null },
      ],
    });
    expect(isScheduledOn(h, "2026-11-01")).toBe(true);
    expect(isScheduledOn(h, "2026-11-02")).toBe(false);
    expect(isScheduledOn(h, "2026-11-04")).toBe(true);
    expect(frequencyText(h, WEEKDAYS_SHORT)).toBe("A cada 3 dias");
  });

  it("dias passados usam a programação vigente naquela data", () => {
    // Até 30/11: só segundas; a partir de 01/12: todos os dias.
    const h = habit({
      frequency: "daily",
      startsOn: "2026-11-01",
      schedules: [
        { id: "a", from: "2026-11-01", until: "2026-11-30", frequency: "custom", weekdays: [1], timesPerWeek: null, intervalDays: null, target: null, unit: null },
        { id: "b", from: "2026-12-01", until: null, frequency: "daily", weekdays: [], timesPerWeek: null, intervalDays: null, target: null, unit: null },
      ],
      entries: { "2026-11-30": 1, "2026-11-23": 1, [TODAY]: 1 },
    });
    expect(isScheduledOn(h, "2026-11-29")).toBe(false); // domingo, regra antiga
    expect(isScheduledOn(h, "2026-12-06")).toBe(true); // domingo, regra nova
    // hoje (diário) + segunda 30/11 + segunda 23/11 (dias não previstos não quebram)
    expect(currentStreak(h, TODAY, 1)).toEqual({ count: 3, unit: "dias" });
  });
});

