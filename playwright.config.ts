import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";

/**
 * Testes E2E contra o Supabase LOCAL (scripts/local-supabase/start.sh).
 * Nunca apontar estes testes para o projeto Supabase real: eles criam e
 * apagam contas de teste.
 */
function loadEnv(file: string): Record<string, string> {
  if (!fs.existsSync(file)) return {};
  return Object.fromEntries(
    fs
      .readFileSync(file, "utf8")
      .split("\n")
      .filter((l) => l && !l.startsWith("#") && l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
  );
}
const env = loadEnv(".env.test.local");
if (env.NEXT_PUBLIC_SUPABASE_URL && !/127\.0\.0\.1|localhost/.test(env.NEXT_PUBLIC_SUPABASE_URL)) {
  throw new Error("Os testes E2E só podem rodar contra o Supabase local.");
}
Object.assign(process.env, env);

/**
 * O build do app embute NEXT_PUBLIC_SUPABASE_URL. Um build feito com o
 * .env.local apontando para o Supabase real faria os testes (que criam e
 * apagam contas) irem para o banco real: só aceita o build marcado por
 * `npm run build:test` (scripts/with-test-env.mjs), que usa o Supabase local.
 */
function assertLocalBuild() {
  if (!fs.existsSync(".next/BUILD_ID")) return; // sem build: next start falha sozinho
  const id = fs.readFileSync(".next/BUILD_ID", "utf8").trim();
  const mark = fs.existsSync(".next/E2E_LOCAL_BUILD") ? fs.readFileSync(".next/E2E_LOCAL_BUILD", "utf8").trim() : "";
  if (id !== mark) throw new Error("O build atual não foi feito para os testes locais. Rode `npm run test:e2e` (ou `npm run build:test`).");
}
assertLocalBuild();

const PORT = 3000;

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "off",
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : undefined,
  },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"] } },
    { name: "tablet", use: { ...devices["Galaxy Tab S4"] }, grep: /@tablet/ },
    { name: "desktop", use: { viewport: { width: 1366, height: 900 } }, grep: /@desktop/ },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/entrar`,
    reuseExistingServer: true,
    timeout: 120_000,
    env: { ...env, PORT: String(PORT) },
  },
});
