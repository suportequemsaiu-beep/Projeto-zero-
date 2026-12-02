#!/usr/bin/env node
/**
 * Confere a configuração para usar o Supabase REAL do Projeto Zero
 * (wgqndgogxmkfnfifmxdh) SEM imprimir nenhum valor de chave.
 *
 *   node scripts/check-real-env.mjs            # só arquivos/variáveis
 *   node scripts/check-real-env.mjs --online   # + leitura de /auth/v1/settings
 *
 * Lê .env.local (se existir) e o ambiente do processo. Não escreve nada, não
 * cria contas e não altera o banco: a opção --online faz um único GET público
 * de configurações do Auth.
 */
import fs from "node:fs";

const REF = "wgqndgogxmkfnfifmxdh";
const FORBIDDEN_REFS = ["shpufysgcwffdnavpxwq"]; // Quem Saiu: nunca usar.
const online = process.argv.includes("--online");

function parseEnvFile(file) {
  if (!fs.existsSync(file)) return null;
  return Object.fromEntries(
    fs
      .readFileSync(file, "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#") && l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
  );
}

const file = parseEnvFile(".env.local");
const env = { ...(file ?? {}), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith("NEXT_PUBLIC_"))) };
const problems = [];
const ok = [];
const say = (list, msg) => list.push(msg);

say(file ? ok : problems, file ? ".env.local encontrado (ignorado pelo git)." : "Falta o arquivo .env.local (copie de .env.example).");

// 1) URL
const url = env.NEXT_PUBLIC_SUPABASE_URL;
if (!url) say(problems, "Falta NEXT_PUBLIC_SUPABASE_URL.");
else if (FORBIDDEN_REFS.some((r) => url.includes(r))) say(problems, "NEXT_PUBLIC_SUPABASE_URL aponta para o projeto do Quem Saiu. Use o do Projeto Zero.");
else if (url.replace(/\/$/, "") !== `https://${REF}.supabase.co`) say(problems, `NEXT_PUBLIC_SUPABASE_URL deve ser exatamente https://${REF}.supabase.co.`);
else say(ok, `NEXT_PUBLIC_SUPABASE_URL aponta para o projeto ${REF}.`);

// 2) Chave publicável
const keyName = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ? "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" : env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "NEXT_PUBLIC_SUPABASE_ANON_KEY" : null;
const key = keyName ? env[keyName] : "";
function claims(token) {
  const p = token.split(".");
  if (p.length !== 3) return null;
  try {
    return JSON.parse(Buffer.from(p[1], "base64url").toString());
  } catch {
    return null;
  }
}
if (!keyName) say(problems, "Falta NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (chave publicável do projeto; Settings → API Keys).");
else if (key.startsWith("sb_secret_")) say(problems, `${keyName} contém uma chave SECRETA. Remova-a já e use a publicável (sb_publishable_…).`);
else if (key.startsWith("sb_publishable_")) say(ok, `${keyName} tem formato de chave publicável.`);
else {
  const c = claims(key);
  if (!c) say(problems, `${keyName} não tem formato reconhecido (esperado sb_publishable_… ou JWT anon).`);
  else if (c.role !== "anon") say(problems, `${keyName} não é anon/publicável (role diferente). Remova-a.`);
  else if (c.ref && c.ref !== REF) say(problems, `${keyName} é de outro projeto Supabase.`);
  else say(ok, `${keyName} é uma chave anon (legada) do projeto ${REF}.`);
}

// 3) URL do site (links de e-mail)
const site = env.NEXT_PUBLIC_SITE_URL;
if (!site) say(problems, "Falta NEXT_PUBLIC_SITE_URL (endereço onde o app roda; usado nos e-mails de confirmação/recuperação).");
else say(ok, `NEXT_PUBLIC_SITE_URL definido (${/localhost|127\.0\.0\.1/.test(site) ? "local" : "remoto"}).`);

// 4) Nenhum segredo em variáveis públicas
for (const [k, v] of Object.entries(env)) {
  if (!k.startsWith("NEXT_PUBLIC_")) continue;
  if (/SERVICE|SECRET|PASSWORD|PRIVATE/i.test(k) || String(v).startsWith("sb_secret_") || claims(String(v))?.role === "service_role")
    say(problems, `${k} parece conter um segredo e seria enviado ao navegador. Remova.`);
}
if (file && Object.keys(file).some((k) => /SERVICE_ROLE|SB_SECRET|SECRET_KEY/i.test(k)))
  say(problems, ".env.local contém uma variável de chave secreta. O app web não usa nenhuma; remova-a.");

// 5) Conectividade (opcional, somente leitura)
if (online && !problems.some((p) => /URL|chave|CHAVE|KEY/.test(p))) {
  try {
    const res = await fetch(`https://${REF}.supabase.co/auth/v1/settings`, { headers: { apikey: key } });
    if (!res.ok) say(problems, `O Auth respondeu ${res.status} com essa chave (chave inválida ou revogada?).`);
    else {
      const s = await res.json();
      say(ok, "A chave foi aceita pelo Auth do projeto (leitura de /auth/v1/settings).");
      say(ok, `Cadastro por e-mail: ${s.disable_signup ? "DESATIVADO" : "ativo"}; confirmação de e-mail: ${s.mailer_autoconfirm ? "desligada (autoconfirmação)" : "exigida"}.`);
    }
  } catch (e) {
    say(problems, `Não foi possível falar com o projeto (${e?.cause?.code ?? e?.name ?? "erro de rede"}).`);
  }
} else if (!online) {
  say(ok, "(Use --online para validar a chave no Auth do projeto, somente leitura.)");
}

for (const m of ok) console.log(`ok   ${m}`);
for (const m of problems) console.log(`FALTA ${m}`);
console.log(problems.length ? `\n${problems.length} pendência(s). Nenhum valor de chave foi exibido.` : "\nConfiguração pronta para o teste no banco real.");
process.exit(problems.length ? 1 : 0);
