import { describe, expect, it } from "vitest";
import { conflictsWith, expandEvent, occurrencesOn, overlappingKeys } from "../logic";
import type { CalendarEvent } from "../types";

const TZ = "America/Sao_Paulo"; // UTC-3, sem horário de verão

function ev(p: Partial<CalendarEvent>): CalendarEvent {
  return {
    id: "e1",
    title: "Evento",
    description: null,
    location: null,
    startsAt: "2026-12-01T12:00:00.000Z", // 09:00 local
    endsAt: "2026-12-01T13:00:00.000Z",
    allDay: false,
    categoryId: null,
    recurrence: "none",
    recurrenceUntil: null,
    reminders: [],
    ...p,
  };
}

describe("agenda — expansão de recorrência", () => {
  it("evento único dentro e fora do intervalo", () => {
    expect(expandEvent(ev({}), "2026-12-01", "2026-12-01", TZ)).toHaveLength(1);
    expect(expandEvent(ev({}), "2026-12-02", "2026-12-31", TZ)).toHaveLength(0);
    const [o] = expandEvent(ev({}), "2026-11-01", "2026-12-31", TZ);
    expect(o).toMatchObject({ startDate: "2026-12-01", startTime: "09:00", endTime: "10:00" });
  });

  it("diário e semanal com data final", () => {
    const daily = expandEvent(ev({ recurrence: "daily", recurrenceUntil: "2026-12-05" }), "2026-12-01", "2026-12-31", TZ);
    expect(daily.map((o) => o.startDate)).toEqual(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    const weekly = expandEvent(ev({ recurrence: "weekly" }), "2027-01-01", "2027-01-31", TZ);
    expect(weekly.map((o) => o.startDate)).toEqual(["2027-01-05", "2027-01-12", "2027-01-19", "2027-01-26"]);
    expect(weekly[0].startTime).toBe("09:00");
  });

  it("mensal pula meses sem o dia (RFC 5545)", () => {
    const m = expandEvent(ev({ startsAt: "2027-01-31T12:00:00.000Z", endsAt: "2027-01-31T13:00:00.000Z", recurrence: "monthly" }), "2027-01-01", "2027-05-31", TZ);
    expect(m.map((o) => o.startDate)).toEqual(["2027-01-31", "2027-03-31", "2027-05-31"]);
  });

  it("anual em 29/02 só aparece em ano bissexto", () => {
    const y = expandEvent(ev({ startsAt: "2028-02-29T15:00:00.000Z", endsAt: "2028-02-29T16:00:00.000Z", recurrence: "yearly" }), "2028-01-01", "2033-12-31", TZ);
    expect(y.map((o) => o.startDate)).toEqual(["2028-02-29", "2032-02-29"]);
  });

  it("evento que atravessa dias aparece em todos e entra no intervalo pelo fim", () => {
    const multi = ev({ startsAt: "2026-12-01T23:00:00.000Z", endsAt: "2026-12-03T12:00:00.000Z" }); // 20h dia 1 → 9h dia 3
    const list = expandEvent(multi, "2026-12-02", "2026-12-02", TZ);
    expect(list).toHaveLength(1);
    expect(occurrencesOn(list, "2026-12-03")).toHaveLength(1);
    expect(occurrencesOn(list, "2026-12-04")).toHaveLength(0);
  });

  it("dia inteiro", () => {
    const [o] = expandEvent(ev({ allDay: true, startsAt: "2026-12-10T03:00:00.000Z", endsAt: "2026-12-11T02:59:00.000Z" }), "2026-12-01", "2026-12-31", TZ);
    expect(o).toMatchObject({ startDate: "2026-12-10", endDate: "2026-12-10", allDay: true, startTime: "" });
  });

  it("intervalo distante não itera desde o início (desempenho)", () => {
    const list = expandEvent(ev({ recurrence: "daily" }), "2036-12-01", "2036-12-07", TZ);
    expect(list).toHaveLength(7);
  });
});

describe("agenda — conflitos", () => {
  it("detecta sobreposição de horários", () => {
    const a = expandEvent(ev({ id: "a" }), "2026-12-01", "2026-12-01", TZ);
    const b = expandEvent(ev({ id: "b", startsAt: "2026-12-01T12:30:00.000Z", endsAt: "2026-12-01T14:00:00.000Z" }), "2026-12-01", "2026-12-01", TZ);
    const c = expandEvent(ev({ id: "c", startsAt: "2026-12-01T13:00:00.000Z", endsAt: "2026-12-01T14:00:00.000Z" }), "2026-12-01", "2026-12-01", TZ);
    expect([...overlappingKeys([...a, ...b, ...c])].sort()).toEqual(["a:2026-12-01", "b:2026-12-01", "c:2026-12-01"]);
    expect(overlappingKeys([...a, ...c]).size).toBe(0); // encostar não é conflito
    expect(conflictsWith([...a, ...c], "2026-12-01T12:30:00.000Z", "2026-12-01T12:45:00.000Z").map((o) => o.eventId)).toEqual(["a"]);
    expect(conflictsWith(a, "2026-12-01T12:30:00.000Z", "2026-12-01T12:45:00.000Z", "a")).toHaveLength(0);
  });
});
