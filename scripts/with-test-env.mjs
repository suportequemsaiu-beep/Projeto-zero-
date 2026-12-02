#!/usr/bin/env node
/**
 * Roda um comando com as variáveis do Supabase LOCAL (.env.test.local).
 * Variáveis do processo têm precedência sobre o .env.local no Next.js, então
 * um build feito por aqui nunca embute o projeto real, mesmo que o .env.local
 * aponte para ele. Uso: node scripts/with-test-env.mjs next build
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const file = ".env.test.local";
if (!fs.existsSync(file)) {
  console.error(`Falta ${file}: rode scripts/local-supabase/start.sh primeiro.`);
  process.exit(1);
}
const env = Object.fromEntries(
  fs
    .readFileSync(file, "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(env.NEXT_PUBLIC_SUPABASE_URL ?? "")) {
  console.error(`${file} não aponta para o Supabase local; recusado.`);
  process.exit(1);
}
const [cmd, ...args] = process.argv.slice(2);
const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, ...env } });
// Marca o build como feito com o Supabase local; o Playwright só aceita
// rodar contra um build com esta marca (ver playwright.config.ts).
if (r.status === 0 && fs.existsSync(".next/BUILD_ID")) {
  fs.writeFileSync(".next/E2E_LOCAL_BUILD", fs.readFileSync(".next/BUILD_ID", "utf8").trim());
}
process.exit(r.status ?? 1);
