import {
  Atkinson_Hyperlegible,
  Cormorant_Garamond,
  Crimson_Pro,
  DM_Sans,
  EB_Garamond,
  Fraunces,
  Jost,
  Nunito,
  Pinyon_Script,
  Playfair_Display,
} from "next/font/google";

/*
 * Fontes servidas pelo próprio domínio (next/font baixa no build), sem
 * requisições ao Google em tempo de execução. Só as fontes do tema padrão
 * são pré-carregadas; as demais carregam quando o tema/fonte é usado.
 */

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--ff-cormorant",
  display: "swap",
});
const jost = Jost({ subsets: ["latin"], variable: "--ff-jost", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--ff-playfair",
  display: "swap",
  preload: false,
});
const nunito = Nunito({ subsets: ["latin"], variable: "--ff-nunito", display: "swap", preload: false });
const ebgaramond = EB_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--ff-ebgaramond",
  display: "swap",
  preload: false,
});
const crimson = Crimson_Pro({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--ff-crimson",
  display: "swap",
  preload: false,
});
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--ff-fraunces",
  display: "swap",
  preload: false,
});
const dmsans = DM_Sans({ subsets: ["latin"], variable: "--ff-dmsans", display: "swap", preload: false });
const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--ff-atkinson",
  display: "swap",
  preload: false,
});
const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--ff-pinyon",
  display: "swap",
  preload: false,
});

export const fontVariablesClassName = [
  cormorant,
  jost,
  playfair,
  nunito,
  ebgaramond,
  crimson,
  fraunces,
  dmsans,
  atkinson,
  pinyon,
]
  .map((f) => f.variable)
  .join(" ");
