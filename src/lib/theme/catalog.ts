/**
 * Catálogo de temas do Projeto Zero.
 *
 * Os quatro temas-base (Luxury, Coquette, Dark Academia, Botanical) estão
 * incluídos no Planner Essencial (Documento Mestre §2 e §5.8). O catálogo foi
 * desenhado para crescer com temas extras vendidos individualmente; a
 * concessão desses temas dependerá de entitlements (ainda sem preço,
 * checkout ou provedor de pagamento definidos — ver docs/PENDENCIAS.md).
 */

export type ColorMode = "light" | "dark";

/** Tokens de cor de um tema num modo (claro ou escuro). */
export interface Palette {
  /** Fundo da página. */
  bg: string;
  /** Fundo alternativo (faixas, barra lateral). */
  bgAlt: string;
  /** Superfície de cartões e folhas. */
  surface: string;
  /** Superfície levemente destacada (campos, hover). */
  surface2: string;
  /** Texto principal. */
  ink: string;
  /** Texto secundário. */
  inkMuted: string;
  /** Linhas e bordas. */
  line: string;
  /** Linha forte (bordas de campos). */
  lineStrong: string;
  /** Cor de destaque (botões, links, foco). */
  accent: string;
  /** Texto sobre a cor de destaque. */
  onAccent: string;
  /** Fundo suave da cor de destaque. */
  accentSoft: string;
  /** Cor decorativa (filetes, ornamentos) — não usada para texto. */
  ornament: string;
  success: string;
  warning: string;
  danger: string;
  /** Cor do navegador/sistema (theme-color). */
  chrome: string;
}

export type DecorStyle = "luxury" | "coquette" | "academia" | "botanical";

export interface ThemeDefinition {
  id: string;
  name: string;
  tagline: string;
  /** "base" = incluído na compra; "extra" = compra individual futura. */
  collection: "base" | "extra";
  /** Chave de entitlement exigida para temas extras (ainda não comercializados). */
  entitlementKey?: string;
  fonts: { display: FontId; body: FontId };
  /** Ajustes de forma que mudam o caráter do tema, não só a cor. */
  shape: {
    radiusSm: string;
    radiusMd: string;
    radiusLg: string;
    /** Raio dos botões (pílula no Coquette, reto no Academia…). */
    radiusButton: string;
    borderWidth: string;
    /** Transformação aplicada aos títulos de seção. */
    headingCase: "none" | "uppercase" | "small-caps";
    headingTracking: string;
    headingWeight: number;
    /** Sombra característica. */
    shadow: string;
    shadowLg: string;
  };
  decor: DecorStyle;
  palettes: Record<ColorMode, Palette>;
}

export type FontId =
  | "cormorant"
  | "jost"
  | "playfair"
  | "nunito"
  | "ebgaramond"
  | "crimson"
  | "fraunces"
  | "dmsans"
  | "atkinson"
  | "pinyon";

/** Variáveis CSS geradas por next/font para cada família. */
export const FONT_VARIABLES: Record<FontId, string> = {
  cormorant: "--ff-cormorant",
  jost: "--ff-jost",
  playfair: "--ff-playfair",
  nunito: "--ff-nunito",
  ebgaramond: "--ff-ebgaramond",
  crimson: "--ff-crimson",
  fraunces: "--ff-fraunces",
  dmsans: "--ff-dmsans",
  atkinson: "--ff-atkinson",
  pinyon: "--ff-pinyon",
};

export const FONT_FALLBACKS: Record<FontId, string> = {
  cormorant: "Georgia, 'Times New Roman', serif",
  jost: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  playfair: "Georgia, serif",
  nunito: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  ebgaramond: "Georgia, serif",
  crimson: "Georgia, serif",
  fraunces: "Georgia, serif",
  dmsans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  atkinson: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  pinyon: "cursive",
};

export function fontStack(id: FontId): string {
  return `var(${FONT_VARIABLES[id]}), ${FONT_FALLBACKS[id]}`;
}

export const THEMES: readonly ThemeDefinition[] = [
  {
    id: "luxury",
    name: "Luxury",
    tagline: "Marfim, bege e dourado. Serifas altas e filetes finos.",
    collection: "base",
    fonts: { display: "cormorant", body: "jost" },
    shape: {
      radiusSm: "2px",
      radiusMd: "4px",
      radiusLg: "6px",
      radiusButton: "2px",
      borderWidth: "1px",
      headingCase: "uppercase",
      headingTracking: "0.14em",
      headingWeight: 500,
      shadow: "0 1px 2px rgb(60 44 20 / 0.06), 0 8px 24px -12px rgb(60 44 20 / 0.18)",
      shadowLg: "0 24px 60px -24px rgb(60 44 20 / 0.35)",
    },
    decor: "luxury",
    palettes: {
      light: {
        bg: "#F6F1E8",
        bgAlt: "#EFE7D9",
        surface: "#FFFDF8",
        surface2: "#F8F2E7",
        ink: "#2A231C",
        inkMuted: "#6A5D4F",
        line: "#E5D9C6",
        lineStrong: "#B9A585",
        accent: "#7D5F22",
        onAccent: "#FFFDF8",
        accentSoft: "#F5EDDB",
        ornament: "#C6A15B",
        success: "#3E6B3A",
        warning: "#8A5A12",
        danger: "#9C2F2F",
        chrome: "#F6F1E8",
      },
      dark: {
        bg: "#13110E",
        bgAlt: "#1A1712",
        surface: "#1E1A15",
        surface2: "#27221B",
        ink: "#F2EADB",
        inkMuted: "#B9AC98",
        line: "#3A3228",
        lineStrong: "#6B5B44",
        accent: "#D6B26A",
        onAccent: "#1A150D",
        accentSoft: "#3A2F1C",
        ornament: "#B8934D",
        success: "#8CC08A",
        warning: "#E2B35F",
        danger: "#EE8C84",
        chrome: "#13110E",
      },
    },
  },
  {
    id: "coquette",
    name: "Coquette",
    tagline: "Rosa delicado, laços e cantos macios. Romântico sem perder a clareza.",
    collection: "base",
    fonts: { display: "playfair", body: "nunito" },
    shape: {
      radiusSm: "10px",
      radiusMd: "18px",
      radiusLg: "26px",
      radiusButton: "999px",
      borderWidth: "1.5px",
      headingCase: "none",
      headingTracking: "0",
      headingWeight: 600,
      shadow: "0 2px 4px rgb(194 65 107 / 0.06), 0 10px 26px -14px rgb(194 65 107 / 0.30)",
      shadowLg: "0 26px 60px -26px rgb(150 40 80 / 0.40)",
    },
    decor: "coquette",
    palettes: {
      light: {
        bg: "#FFF4F6",
        bgAlt: "#FDE8EE",
        surface: "#FFFFFF",
        surface2: "#FFF7F9",
        ink: "#4A2531",
        inkMuted: "#86596A",
        line: "#F6D3DD",
        lineStrong: "#E3A3B6",
        accent: "#A82E59",
        onAccent: "#FFFFFF",
        accentSoft: "#FCE1EA",
        ornament: "#F29BB8",
        success: "#3C7350",
        warning: "#8F5A10",
        danger: "#B02A3A",
        chrome: "#FFF4F6",
      },
      dark: {
        bg: "#1F1218",
        bgAlt: "#26161D",
        surface: "#2C1A22",
        surface2: "#36212B",
        ink: "#FCE8EE",
        inkMuted: "#D8AFBE",
        line: "#4A2D39",
        lineStrong: "#7A4B5E",
        accent: "#F59BBB",
        onAccent: "#2A0F1A",
        accentSoft: "#4A2433",
        ornament: "#E07A9F",
        success: "#94D1A7",
        warning: "#EDC074",
        danger: "#FF9AA6",
        chrome: "#1F1218",
      },
    },
  },
  {
    id: "dark-academia",
    name: "Dark Academia",
    tagline: "Pergaminho, couro e tinta. Serifas clássicas e caderno pautado.",
    collection: "base",
    fonts: { display: "ebgaramond", body: "crimson" },
    shape: {
      radiusSm: "1px",
      radiusMd: "2px",
      radiusLg: "3px",
      radiusButton: "2px",
      borderWidth: "1px",
      headingCase: "small-caps",
      headingTracking: "0.04em",
      headingWeight: 600,
      shadow: "0 1px 0 rgb(43 33 24 / 0.08), 0 6px 18px -10px rgb(43 33 24 / 0.35)",
      shadowLg: "0 22px 50px -22px rgb(30 20 10 / 0.55)",
    },
    decor: "academia",
    palettes: {
      light: {
        bg: "#EDE3D1",
        bgAlt: "#E4D7C0",
        surface: "#F7F0E2",
        surface2: "#EFE5D2",
        ink: "#2A1F16",
        inkMuted: "#5F4E3D",
        line: "#CDB99A",
        lineStrong: "#9C8466",
        accent: "#7A2B26",
        onAccent: "#F7F0E2",
        accentSoft: "#E8D3C4",
        ornament: "#8C6A3F",
        success: "#355E3B",
        warning: "#7D4F0E",
        danger: "#8E1F1F",
        chrome: "#3B2C20",
      },
      dark: {
        bg: "#16110C",
        bgAlt: "#1C1610",
        surface: "#211A13",
        surface2: "#2A2119",
        ink: "#EADCC4",
        inkMuted: "#B7A387",
        line: "#3D3225",
        lineStrong: "#6E5A42",
        accent: "#D98B78",
        onAccent: "#1E120D",
        accentSoft: "#3F2620",
        ornament: "#A3824F",
        success: "#8FBF8F",
        warning: "#DDB06A",
        danger: "#F0928A",
        chrome: "#16110C",
      },
    },
  },
  {
    id: "botanical",
    name: "Botanical",
    tagline: "Verde-folha, papel natural e formas orgânicas. Calmo e respirável.",
    collection: "base",
    fonts: { display: "fraunces", body: "dmsans" },
    shape: {
      radiusSm: "8px",
      radiusMd: "16px",
      radiusLg: "22px",
      radiusButton: "14px",
      borderWidth: "1px",
      headingCase: "none",
      headingTracking: "-0.01em",
      headingWeight: 600,
      shadow: "0 1px 2px rgb(31 60 40 / 0.06), 0 10px 28px -16px rgb(31 60 40 / 0.28)",
      shadowLg: "0 26px 60px -26px rgb(20 50 30 / 0.40)",
    },
    decor: "botanical",
    palettes: {
      light: {
        bg: "#F2F4EC",
        bgAlt: "#E7ECDF",
        surface: "#FFFFFC",
        surface2: "#F5F7F0",
        ink: "#1D2A21",
        inkMuted: "#526456",
        line: "#D6DFCF",
        lineStrong: "#9DB29A",
        accent: "#2E6A45",
        onAccent: "#FFFFFC",
        accentSoft: "#DDEBDD",
        ornament: "#7FA77F",
        success: "#2E6A45",
        warning: "#85590F",
        danger: "#A33A2C",
        chrome: "#F2F4EC",
      },
      dark: {
        bg: "#0F1712",
        bgAlt: "#131D16",
        surface: "#18231B",
        surface2: "#1F2C22",
        ink: "#E2EDE1",
        inkMuted: "#A5BBA6",
        line: "#2C3C30",
        lineStrong: "#4E6853",
        accent: "#86CC9C",
        onAccent: "#0D1F13",
        accentSoft: "#21392A",
        ornament: "#5E8F68",
        success: "#86CC9C",
        warning: "#E3BC6E",
        danger: "#F29A8B",
        chrome: "#0F1712",
      },
    },
  },
];

export const DEFAULT_THEME_ID = "luxury";

export function getTheme(id: string | undefined | null): ThemeDefinition {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === DEFAULT_THEME_ID)!;
}

/**
 * Cores de destaque que o usuário pode escolher no lugar da cor padrão do
 * tema. Cada uma tem variante para modo claro e escuro, com contraste
 * verificado em testes (src/lib/theme/__tests__/contrast.test.ts).
 */
export interface AccentOption {
  id: string;
  name: string;
  light: { accent: string; onAccent: string; accentSoft: string };
  dark: { accent: string; onAccent: string; accentSoft: string };
}

export const ACCENTS: readonly AccentOption[] = [
  {
    id: "ouro",
    name: "Ouro",
    light: { accent: "#7D5F22", onAccent: "#FFFFFF", accentSoft: "#F1E6CF" },
    dark: { accent: "#D6B26A", onAccent: "#1A150D", accentSoft: "#3A2F1C" },
  },
  {
    id: "rosa",
    name: "Rosa",
    light: { accent: "#A82E59", onAccent: "#FFFFFF", accentSoft: "#FCE1EA" },
    dark: { accent: "#F59BBB", onAccent: "#2A0F1A", accentSoft: "#4A2433" },
  },
  {
    id: "vinho",
    name: "Vinho",
    light: { accent: "#7A2B26", onAccent: "#FFFFFF", accentSoft: "#EBD5CF" },
    dark: { accent: "#E0958A", onAccent: "#1E0F0C", accentSoft: "#43251F" },
  },
  {
    id: "folha",
    name: "Folha",
    light: { accent: "#2E6A45", onAccent: "#FFFFFF", accentSoft: "#DDEBDD" },
    dark: { accent: "#86CC9C", onAccent: "#0D1F13", accentSoft: "#21392A" },
  },
  {
    id: "oceano",
    name: "Oceano",
    light: { accent: "#24587E", onAccent: "#FFFFFF", accentSoft: "#D8E6F0" },
    dark: { accent: "#8DC0E6", onAccent: "#0B1A26", accentSoft: "#1E3344" },
  },
  {
    id: "lavanda",
    name: "Lavanda",
    light: { accent: "#634A9B", onAccent: "#FFFFFF", accentSoft: "#E6DFF3" },
    dark: { accent: "#BDA8F0", onAccent: "#1A1230", accentSoft: "#32284A" },
  },
  {
    id: "terracota",
    name: "Terracota",
    light: { accent: "#A2482A", onAccent: "#FFFFFF", accentSoft: "#F4DFD4" },
    dark: { accent: "#EDA083", onAccent: "#25110A", accentSoft: "#45281D" },
  },
  {
    id: "grafite",
    name: "Grafite",
    light: { accent: "#3B4149", onAccent: "#FFFFFF", accentSoft: "#E1E4E8" },
    dark: { accent: "#C9CED6", onAccent: "#15181C", accentSoft: "#30353C" },
  },
];

/** Fontes de texto selecionáveis (lista controlada — Documento Mestre §5.8). */
export const BODY_FONT_OPTIONS: readonly { id: "theme" | FontId; name: string; hint: string }[] = [
  { id: "theme", name: "Padrão do tema", hint: "Usa a fonte pensada para o tema escolhido." },
  { id: "jost", name: "Jost", hint: "Geométrica e limpa." },
  { id: "nunito", name: "Nunito", hint: "Arredondada e amigável." },
  { id: "dmsans", name: "DM Sans", hint: "Moderna e neutra." },
  { id: "crimson", name: "Crimson Pro", hint: "Serifada, de livro." },
  { id: "atkinson", name: "Atkinson Hyperlegible", hint: "Desenhada para máxima legibilidade." },
];

export const TEXT_SIZES = [
  { id: "sm", name: "Pequeno", scale: 0.92 },
  { id: "md", name: "Padrão", scale: 1 },
  { id: "lg", name: "Grande", scale: 1.1 },
  { id: "xl", name: "Muito grande", scale: 1.22 },
] as const;

export const DECOR_LEVELS = [
  { id: "full", name: "Completa", hint: "Ornamentos e detalhes do tema." },
  { id: "subtle", name: "Discreta", hint: "Só filetes e acabamentos leves." },
  { id: "none", name: "Nenhuma", hint: "Interface limpa, sem ornamentos." },
] as const;

/**
 * Regra de acesso a temas. Temas-base são sempre liberados; temas extras
 * exigem um entitlement correspondente. Enquanto não houver catálogo de
 * produtos e checkout aprovados, a lista de entitlements chega vazia.
 */
export function canUseTheme(theme: ThemeDefinition, ownedEntitlements: ReadonlySet<string>): boolean {
  if (theme.collection === "base") return true;
  return Boolean(theme.entitlementKey && ownedEntitlements.has(theme.entitlementKey));
}

export const BASE_THEMES = THEMES.filter((t) => t.collection === "base");
export const EXTRA_THEMES = THEMES.filter((t) => t.collection === "extra");
