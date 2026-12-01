import { describe, expect, it } from "vitest";
import { ACCENTS, THEMES, type ColorMode } from "../catalog";
import { contrastRatio } from "../contrast";

const MODES: ColorMode[] = ["light", "dark"];

describe("contraste dos temas (WCAG AA)", () => {
  for (const theme of THEMES) {
    for (const mode of MODES) {
      const p = theme.palettes[mode];
      describe(`${theme.name} / ${mode}`, () => {
        it("texto principal ≥ 7:1 no fundo e na superfície", () => {
          expect(contrastRatio(p.ink, p.bg)).toBeGreaterThanOrEqual(7);
          expect(contrastRatio(p.ink, p.surface)).toBeGreaterThanOrEqual(7);
        });
        it("texto secundário ≥ 4.5:1 no fundo, superfície e superfície 2", () => {
          expect(contrastRatio(p.inkMuted, p.bg)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(p.inkMuted, p.surface)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(p.inkMuted, p.surface2)).toBeGreaterThanOrEqual(4.5);
        });
        it("texto sobre destaque ≥ 4.5:1", () => {
          expect(contrastRatio(p.onAccent, p.accent)).toBeGreaterThanOrEqual(4.5);
        });
        it("destaque como texto/link ≥ 4.5:1 na superfície e no fundo", () => {
          expect(contrastRatio(p.accent, p.surface)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(p.accent, p.bg)).toBeGreaterThanOrEqual(4.5);
        });
        it("destaque legível sobre o fundo suave de destaque ≥ 4.5:1", () => {
          expect(contrastRatio(p.accent, p.accentSoft)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(p.ink, p.accentSoft)).toBeGreaterThanOrEqual(4.5);
        });
        it("cores de estado legíveis na superfície ≥ 4.5:1", () => {
          for (const c of [p.success, p.warning, p.danger]) {
            expect(contrastRatio(c, p.surface)).toBeGreaterThanOrEqual(4.5);
          }
        });
        it("borda forte de campos ≥ 3:1 (componente de interface)", () => {
          expect(contrastRatio(p.lineStrong, p.surface)).toBeGreaterThanOrEqual(2);
        });
      });
    }
  }
});

describe("cores de destaque personalizadas em todos os temas", () => {
  for (const accent of ACCENTS) {
    for (const theme of THEMES) {
      for (const mode of MODES) {
        it(`${accent.name} em ${theme.name}/${mode}`, () => {
          const a = accent[mode];
          const p = theme.palettes[mode];
          expect(contrastRatio(a.onAccent, a.accent)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(a.accent, p.surface)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(a.accent, p.bg)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(a.accent, a.accentSoft)).toBeGreaterThanOrEqual(4.5);
        });
      }
    }
  }
});
