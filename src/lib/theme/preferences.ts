import { z } from "zod";
import {
  ACCENTS,
  BODY_FONT_OPTIONS,
  DECOR_LEVELS,
  DEFAULT_THEME_ID,
  TEXT_SIZES,
  THEMES,
} from "./catalog";

/**
 * Preferências visuais. São separadas dos dados do usuário (Documento Mestre
 * §5.8): trocar o tema nunca altera registros de agenda, tarefas, finanças etc.
 */
export const appearanceSchema = z.object({
  theme: z.string().refine((v) => THEMES.some((t) => t.id === v), "Tema inválido"),
  mode: z.enum(["light", "dark", "auto"]),
  accent: z.string().refine((v) => v === "theme" || ACCENTS.some((a) => a.id === v), "Cor inválida"),
  font: z.string().refine((v) => BODY_FONT_OPTIONS.some((f) => f.id === v), "Fonte inválida"),
  textSize: z.enum(TEXT_SIZES.map((s) => s.id) as [string, ...string[]]),
  decor: z.enum(DECOR_LEVELS.map((d) => d.id) as [string, ...string[]]),
});

export type Appearance = z.infer<typeof appearanceSchema>;

export const DEFAULT_APPEARANCE: Appearance = {
  theme: DEFAULT_THEME_ID,
  mode: "auto",
  accent: "theme",
  font: "theme",
  textSize: "md",
  decor: "full",
};

/** Cookie que espelha a preferência para o servidor renderizar sem "piscar". */
export const APPEARANCE_COOKIE = "pz_appearance";

export function parseAppearance(raw: unknown): Appearance {
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(decodeURIComponent(raw));
    } catch {
      return DEFAULT_APPEARANCE;
    }
  }
  if (!raw || typeof raw !== "object") return DEFAULT_APPEARANCE;
  // Campo a campo: um valor inválido não derruba os demais.
  const merged: Record<string, unknown> = { ...DEFAULT_APPEARANCE };
  for (const key of Object.keys(DEFAULT_APPEARANCE) as (keyof Appearance)[]) {
    const candidate = (raw as Record<string, unknown>)[key];
    const field = appearanceSchema.shape[key];
    if (field.safeParse(candidate).success) merged[key] = candidate;
  }
  return merged as Appearance;
}

export function serializeAppearance(value: Appearance): string {
  return encodeURIComponent(JSON.stringify(value));
}

/** Atributos aplicados ao <html>. */
export function appearanceAttributes(a: Appearance): Record<string, string> {
  return {
    "data-theme": a.theme,
    "data-mode": a.mode,
    "data-accent": a.accent,
    "data-font": a.font,
    "data-size": a.textSize,
    "data-decor": a.decor,
  };
}
