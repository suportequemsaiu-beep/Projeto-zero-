import { describe, expect, it } from "vitest";
import { deadlineText, goalProgress, numericProgressText } from "../logic";

const step = (done: boolean) => ({ id: String(Math.random()), title: "x", done, position: 0 });
const base = { steps: [], currentValue: 0, targetValue: null };

describe("metas", () => {
  it("progresso por etapas", () => {
    expect(goalProgress({ ...base, type: "milestones", status: "in_progress" })).toBe(0);
    expect(goalProgress({ ...base, type: "milestones", status: "in_progress", steps: [step(true), step(false), step(false)] })).toBe(33);
  });
  it("progresso numérico limitado a 0–100 e arredondado para baixo", () => {
    expect(goalProgress({ ...base, type: "numeric", status: "in_progress", currentValue: 3, targetValue: 12 })).toBe(25);
    expect(goalProgress({ ...base, type: "numeric", status: "in_progress", currentValue: 11.9, targetValue: 12 })).toBe(99);
    expect(goalProgress({ ...base, type: "numeric", status: "in_progress", currentValue: 20, targetValue: 12 })).toBe(100);
    expect(numericProgressText({ currentValue: 2.5, targetValue: 10, unit: "km" })).toBe("2,5 de 10 km");
  });
  it("concluída = 100; 'só concluir' = 0 até concluir", () => {
    expect(goalProgress({ ...base, type: "completion", status: "in_progress" })).toBe(0);
    expect(goalProgress({ ...base, type: "completion", status: "completed" })).toBe(100);
  });
  it("prazo", () => {
    expect(deadlineText(null, "2026-12-01")).toBeNull();
    expect(deadlineText("2026-12-01", "2026-12-01")).toEqual({ text: "vence hoje", late: false });
    expect(deadlineText("2026-12-06", "2026-12-01")?.text).toBe("faltam 5 dias");
    expect(deadlineText("2026-11-30", "2026-12-01")).toEqual({ text: "atrasada há 1 dia", late: true });
  });
});
