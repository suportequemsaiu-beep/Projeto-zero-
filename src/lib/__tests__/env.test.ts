import { describe, expect, it } from "vitest";
import { publicSupabaseEnvProblem, PROJECT_REF } from "../env";

const jwt = (claims: Record<string, unknown>) =>
  ["e30", Buffer.from(JSON.stringify(claims)).toString("base64url"), "assinatura"].join(".");
const REAL = `https://${PROJECT_REF}.supabase.co`;

describe("configuração pública do Supabase", () => {
  it("aceita o projeto do Projeto Zero com chave publicável ou anon", () => {
    expect(publicSupabaseEnvProblem(REAL, "sb_publishable_abc123")).toBeNull();
    expect(publicSupabaseEnvProblem(REAL, jwt({ role: "anon", ref: PROJECT_REF }))).toBeNull();
  });
  it("aceita o Supabase local dos testes", () => {
    expect(publicSupabaseEnvProblem("http://127.0.0.1:54321", jwt({ role: "anon" }))).toBeNull();
    expect(publicSupabaseEnvProblem("http://localhost:54321", "sb_publishable_x")).toBeNull();
  });
  it("recusa outro projeto, inclusive o do Quem Saiu", () => {
    expect(publicSupabaseEnvProblem("https://shpufysgcwffdnavpxwq.supabase.co", "sb_publishable_x")).toMatch(/deve ser/);
    expect(publicSupabaseEnvProblem(`http://${PROJECT_REF}.supabase.co`, "sb_publishable_x")).toMatch(/deve ser/);
    expect(publicSupabaseEnvProblem("https://exemplo.com", "sb_publishable_x")).toMatch(/deve ser/);
    expect(publicSupabaseEnvProblem("não é url", "sb_publishable_x")).toMatch(/URL válida/);
  });
  it("recusa chave secreta ou de outro projeto, sem expor o valor", () => {
    const secret = "sb_secret_NAO_DEVE_APARECER";
    const p = publicSupabaseEnvProblem(REAL, secret);
    expect(p).toMatch(/SECRETA/);
    expect(p).not.toContain("NAO_DEVE_APARECER");
    expect(publicSupabaseEnvProblem(REAL, jwt({ role: "service_role", ref: PROJECT_REF }))).toMatch(/não é a chave anon/);
    expect(publicSupabaseEnvProblem(REAL, jwt({ role: "anon", ref: "shpufysgcwffdnavpxwq" }))).toMatch(/outro projeto/);
  });
});
