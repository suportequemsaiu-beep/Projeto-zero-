#!/usr/bin/env node
/**
 * Compara a réplica LOCAL com o snapshot do banco real, objeto por objeto:
 * tabelas, colunas (tipo, nulidade, padrão, gerada/identidade), restrições,
 * índices, políticas RLS, gatilhos e funções públicas.
 *
 * Uso: LOCAL_DB_URL=postgresql://... node scripts/local-supabase/real/verify-replica.mjs
 * (start.sh grava LOCAL_DB_URL em .env.test.local). Só lê o banco local.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const snap = JSON.parse(readFileSync(join(root, "docs/source/REAL_DATABASE_SCHEMA_SNAPSHOT_2026-12-01.json"), "utf8"));

let dbUrl = process.env.LOCAL_DB_URL;
if (!dbUrl) {
  const env = readFileSync(join(root, ".env.test.local"), "utf8");
  dbUrl = /^LOCAL_DB_URL=(.*)$/m.exec(env)?.[1];
}
if (!dbUrl || !/@(127\.0\.0\.1|localhost):/.test(dbUrl)) throw new Error("Use apenas o banco LOCAL.");

const sql = (query) =>
  JSON.parse(execFileSync("psql", [dbUrl, "-tAqc", `select coalesce(json_agg(x), '[]') from (${query}) x`]).toString());

const norm = (v) => (v === null || v === undefined || v === "None" ? null : String(v));
const problems = [];
function compare(kind, snapItems, localItems, key, fields) {
  const local = new Map(localItems.map((x) => [key(x), x]));
  const seen = new Set();
  for (const s of snapItems) {
    const k = key(s);
    seen.add(k);
    const l = local.get(k);
    if (!l) {
      problems.push(`${kind} ausente na réplica: ${k}`);
      continue;
    }
    for (const f of fields) {
      if (norm(s[f]) !== norm(l[f])) problems.push(`${kind} ${k}.${f}: real=${norm(s[f])} réplica=${norm(l[f])}`);
    }
  }
  for (const k of local.keys()) if (!seen.has(k)) problems.push(`${kind} extra na réplica: ${k}`);
  return snapItems.length;
}

const counts = {};
counts.tabelas = compare(
  "tabela",
  snap.tables,
  sql(`select table_name as name from information_schema.tables where table_schema='public' and table_type='BASE TABLE'`),
  (x) => x.name,
  [],
);
counts.colunas = compare(
  "coluna",
  snap.columns,
  sql(`select table_name as "table", column_name as name, column_default as default, is_nullable as nullable,
         udt_name, data_type, is_generated as generated, is_identity as identity, ordinal_position as ordinal,
         character_maximum_length as char_max_length, numeric_precision, numeric_scale
       from information_schema.columns where table_schema='public'`),
  (x) => `${x.table}.${x.name}`,
  ["default", "nullable", "udt_name", "data_type", "generated", "identity", "ordinal", "char_max_length", "numeric_precision", "numeric_scale"],
);
counts.restricoes = compare(
  "restrição",
  snap.constraints,
  sql(`select conrelid::regclass::text as "table", conname as name, contype as type,
         pg_get_constraintdef(oid, true) as definition, convalidated::text as validated,
         condeferrable::text as deferrable, condeferred::text as initially_deferred
       from pg_constraint where connamespace='public'::regnamespace and conrelid <> 0`),
  (x) => `${x.table}.${x.name}`,
  ["type", "definition"],
);
counts.indices = compare(
  "índice",
  snap.indexes,
  sql(`select tablename as "table", indexname as name, indexdef as definition from pg_indexes where schemaname='public'`),
  (x) => `${x.table}.${x.name}`,
  ["definition"],
);
counts.politicas = compare(
  "política",
  snap.policies.map((p) => ({ ...p, roles: [...p.roles].sort().join(",") })),
  sql(`select tablename as "table", policyname as name, permissive, cmd as command, qual as using, with_check,
         array_to_string(array(select unnest(roles) order by 1), ',') as roles
       from pg_policies where schemaname='public'`),
  (x) => `${x.table}.${x.name}`,
  ["permissive", "command", "using", "with_check", "roles"],
);
counts.gatilhos = compare(
  "gatilho",
  snap.triggers,
  sql(`select c.relname as "table", t.tgname as name, pg_get_triggerdef(t.oid) as definition, t.tgenabled as enabled,
         p.proname as function_name, n.nspname as function_schema
       from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_proc p on p.oid=t.tgfoid
       join pg_namespace n on n.oid=p.pronamespace
       where c.relnamespace='public'::regnamespace and not t.tgisinternal`),
  (x) => `${x.table}.${x.name}`,
  ["enabled", "function_name", "function_schema"],
);
counts.funcoes = compare(
  "função",
  snap.functions,
  sql(`select p.proname as name, pg_get_functiondef(p.oid) as definition, pg_get_function_identity_arguments(p.oid) as identity_args,
         p.prosecdef::text as security_definer, p.provolatile as volatility
       from pg_proc p where p.pronamespace='public'::regnamespace`),
  (x) => x.name,
  ["definition", "identity_args", "volatility"],
);
counts.rls = sql(`select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and relrowsecurity`).length;
if (counts.rls !== snap.tables.length) problems.push(`RLS habilitada em ${counts.rls}/${snap.tables.length} tabelas`);

console.log(JSON.stringify(counts));
if (problems.length) {
  console.log(`${problems.length} divergência(s):`);
  for (const p of problems) console.log(" - " + p);
  process.exit(1);
}
console.log("réplica idêntica ao snapshot em todos os objetos comparados");
