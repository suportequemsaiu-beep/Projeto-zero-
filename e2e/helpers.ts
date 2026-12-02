import { expect, type Page } from "@playwright/test";
import crypto from "node:crypto";

const SUPABASE_URL = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = () => process.env.LOCAL_SERVICE_ROLE_KEY!;

export function uniqueEmail(prefix = "pz") {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}@teste.local`;
}

/** Cria usuário já confirmado via API admin do GoTrue LOCAL. */
export async function createConfirmedUser(opts: { email?: string; password?: string; name?: string } = {}) {
  const email = opts.email ?? uniqueEmail();
  const password = opts.password ?? "Senha1234";
  const res = await fetch(`${SUPABASE_URL()}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY(),
      authorization: `Bearer ${SERVICE_KEY()}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: opts.name ?? "Teste", full_name: opts.name ?? "Teste" },
    }),
  });
  if (!res.ok) throw new Error(`Falha ao criar usuário de teste: ${res.status} ${await res.text()}`);
  const body = (await res.json()) as { id: string };
  return { id: body.id, email, password };
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/inicio/);
}

/** Busca o último e-mail enviado para o endereço no Mailpit local e extrai o link. */
export async function latestEmailLink(to: string): Promise<string> {
  const base = process.env.MAILPIT_URL!;
  for (let i = 0; i < 30; i++) {
    const list = (await (await fetch(`${base}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`)).json()) as {
      messages: { ID: string }[];
    };
    if (list.messages?.length) {
      const msg = (await (await fetch(`${base}/api/v1/message/${list.messages[0].ID}`)).json()) as { HTML: string; Text: string };
      const href = /href="([^"]+)"/.exec(msg.HTML)?.[1] ?? /(https?:\/\/\S+)/.exec(msg.Text)?.[1];
      if (href) return href.replace(/&amp;/g, "&");
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Nenhum e-mail para ${to}`);
}

/** Token de acesso real do usuário (GoTrue LOCAL), para testar RLS direto na API. */
export async function accessToken(email: string, password: string): Promise<string> {
  const res = await fetch(`${SUPABASE_URL()}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Falha no login de teste: ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

/** Chamada PostgREST LOCAL como o usuário dono do token (anon key + JWT do usuário). */
export async function rest(token: string, path: string, init: RequestInit = {}) {
  return fetch(`${SUPABASE_URL()}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      prefer: "return=representation",
      ...(init.headers ?? {}),
    },
  });
}

/** user_id do token (sub do JWT) — o schema real não tem default para user_id. */
export function userIdOf(token: string): string {
  return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).sub as string;
}

/** Data local (America/Sao_Paulo), como o app calcula "hoje" para contas novas. */
export function todaySP(offsetDays = 0): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(Date.now() + offsetDays * 86_400_000));
}

async function insert(token: string, table: string, row: Record<string, unknown>): Promise<{ id: string }> {
  const res = await rest(token, table, { method: "POST", body: JSON.stringify({ user_id: userIdOf(token), ...row }) });
  if (!res.ok) throw new Error(`seed ${table}: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { id: string }[])[0];
}

/** Semeia dados pela API com o token do próprio usuário (passa pela RLS). */
export const seed = {
  task: (t: string, row: Record<string, unknown>) => insert(t, "tasks", row),
  note: (t: string, title: string, text: string) =>
    insert(t, "notes", {
      title,
      content_text: text,
      content_doc: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] },
    }),
  /** Hábito diário de marcar, valendo desde hoje. */
  habit: async (t: string, title: string, effectiveFrom = todaySP()) => {
    const h = await insert(t, "habits", { title });
    const v = await insert(t, "habit_schedule_versions", {
      habit_id: h.id,
      frequency_type: "daily",
      interval_value: 1,
      effective_from: effectiveFrom,
      timezone: "America/Sao_Paulo",
    });
    return { id: h.id, versionId: v.id };
  },
  goal: (t: string, title: string) => insert(t, "goals", { title, goal_type: "completion", starts_on: todaySP() }),
  event: (t: string, title: string, startsAt: string, endsAt: string) =>
    insert(t, "calendar_events", { title, is_all_day: false, starts_at: startsAt, ends_at: endsAt, timezone: "America/Sao_Paulo" }),
  category: (t: string, name: string, scope: "calendar" | "task" | "habit" | "goal") =>
    insert(t, "planner_categories", { name, scope }),
};
