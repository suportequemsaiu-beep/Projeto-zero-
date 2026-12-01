import { describe, expect, it } from "vitest";
import { deadlineText, goalProgress } from "../logic";

const step = (done: boolean) => ({ id: String(Math.random()), title: "x", done, position: 0 });

describe("metas", () => {
  it("progresso por etapas, manual e concluída", () => {
    expect(goalProgress({ progressMode: "steps", manualProgress: 0, status: "active", steps: [] })).toBe(0);
    expect(goalProgress({ progressMode: "steps", manualProgress: 0, status: "active", steps: [step(true), step(false), step(false)] })).toBe(33);
    expect(goalProgress({ progressMode: "manual", manualProgress: 140, status: "active", steps: [] })).toBe(100);
    expect(goalProgress({ progressMode: "manual", manualProgress: 40, status: "completed", steps: [] })).toBe(100);
  });
  it("prazo", () => {
    expect(deadlineText(null, "2026-12-01")).toBeNull();
    expect(deadlineText("2026-12-01", "2026-12-01")).toEqual({ text: "vence hoje", late: false });
    expect(deadlineText("2026-12-06", "2026-12-01")?.text).toBe("faltam 5 dias");
    expect(deadlineText("2026-11-30", "2026-12-01")).toEqual({ text: "atrasada há 1 dia", late: true });
  });
});
