import {
  ACCENTS,
  BODY_FONT_OPTIONS,
  TEXT_SIZES,
  THEMES,
  fontStack,
  type Palette,
  type ThemeDefinition,
} from "./catalog";

const PALETTE_VARS: Record<keyof Palette, string> = {
  bg: "--c-bg",
  bgAlt: "--c-bg-alt",
  surface: "--c-surface",
  surface2: "--c-surface-2",
  ink: "--c-ink",
  inkMuted: "--c-ink-muted",
  line: "--c-line",
  lineStrong: "--c-line-strong",
  accent: "--c-accent",
  onAccent: "--c-on-accent",
  accentSoft: "--c-accent-soft",
  ornament: "--c-ornament",
  success: "--c-success",
  warning: "--c-warning",
  danger: "--c-danger",
  chrome: "--c-chrome",
};

function paletteDecls(p: Palette): string {
  return (Object.keys(PALETTE_VARS) as (keyof Palette)[])
    .map((k) => `${PALETTE_VARS[k]}:${p[k]};`)
    .join("");
}

function shapeDecls(t: ThemeDefinition): string {
  const s = t.shape;
  return [
    `--font-display:${fontStack(t.fonts.display)};`,
    `--font-theme-body:${fontStack(t.fonts.body)};`,
    `--radius-sm:${s.radiusSm};`,
    `--radius-md:${s.radiusMd};`,
    `--radius-lg:${s.radiusLg};`,
    `--radius-button:${s.radiusButton};`,
    `--border-w:${s.borderWidth};`,
    `--heading-transform:${s.headingCase === "uppercase" ? "uppercase" : "none"};`,
    `--heading-variant:${s.headingCase === "small-caps" ? "small-caps" : "normal"};`,
    `--heading-tracking:${s.headingTracking};`,
    `--heading-weight:${s.headingWeight};`,
    `--shadow:${s.shadow};`,
    `--shadow-lg:${s.shadowLg};`,
  ].join("");
}

/**
 * Gera o CSS de todos os temas a partir do catálogo (fonte única de verdade).
 * Modo "auto" segue prefers-color-scheme.
 */
export function buildThemeCss(): string {
  const out: string[] = [];
  for (const t of THEMES) {
    const sel = `:root[data-theme="${t.id}"]`;
    out.push(`${sel}{${shapeDecls(t)}${paletteDecls(t.palettes.light)}color-scheme:light;}`);
    out.push(`${sel}[data-mode="dark"]{${paletteDecls(t.palettes.dark)}color-scheme:dark;}`);
    out.push(
      `@media (prefers-color-scheme: dark){${sel}[data-mode="auto"]{${paletteDecls(t.palettes.dark)}color-scheme:dark;}}`,
    );
  }
  for (const a of ACCENTS) {
    const light = `--c-accent:${a.light.accent};--c-on-accent:${a.light.onAccent};--c-accent-soft:${a.light.accentSoft};`;
    const dark = `--c-accent:${a.dark.accent};--c-on-accent:${a.dark.onAccent};--c-accent-soft:${a.dark.accentSoft};`;
    out.push(`:root[data-accent="${a.id}"]{${light}}`);
    out.push(`:root[data-accent="${a.id}"][data-mode="dark"]{${dark}}`);
    out.push(`@media (prefers-color-scheme: dark){:root[data-accent="${a.id}"][data-mode="auto"]{${dark}}}`);
  }
  for (const f of BODY_FONT_OPTIONS) {
    if (f.id === "theme") continue;
    out.push(`:root[data-font="${f.id}"]{--font-body:${fontStack(f.id)};}`);
  }
  for (const s of TEXT_SIZES) {
    out.push(`:root[data-size="${s.id}"]{--text-scale:${s.scale};}`);
  }
  return out.join("\n");
}

/** Cor da barra do navegador (meta theme-color) para cada tema/modo. */
export function themeChromeColors(themeId: string): { light: string; dark: string } {
  const t = THEMES.find((x) => x.id === themeId) ?? THEMES[0];
  return { light: t.palettes.light.chrome, dark: t.palettes.dark.chrome };
}
