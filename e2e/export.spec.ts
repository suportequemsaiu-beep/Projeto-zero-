import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, seed, signIn, userIdOf } from "./helpers";

test.describe("exportação dos próprios dados (LGPD)", () => {
  test("baixa só os dados da própria conta; sem sessão é recusada; nunca vai para cache", async ({ page, request }) => {
    const a = await createConfirmedUser({ name: "Ana" });
    const b = await createConfirmedUser({ name: "Bia" });
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    await seed.task(ta, { title: "Tarefa da Ana" });
    await seed.note(ta, "Nota da Ana", "conteúdo da Ana");
    await seed.task(tb, { title: "Tarefa da Bia" });
    await seed.note(tb, "Nota da Bia", "segredo da Bia");
    const idA = userIdOf(ta);
    const idB = userIdOf(tb);

    // Sem sessão: 401, sem dados.
    const anon = await request.get("/conta/exportar", { maxRedirects: 0 });
    expect([401, 302, 303, 307]).toContain(anon.status());
    expect(await anon.text()).not.toContain("Tarefa da");

    await signIn(page, a.email, a.password);
    await page.goto("/conta");
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Baixar meus dados" }).click()]);
    expect(download.suggestedFilename()).toMatch(/^projeto-zero-dados-\d{4}-\d{2}-\d{2}\.json$/);

    // Parâmetros do cliente não escolhem de quem são os dados.
    const res = await page.request.get(`/conta/exportar?user_id=${idB}`);
    expect(res.status()).toBe(200);
    expect(res.headers()["cache-control"]).toContain("no-store");
    expect(res.headers()["content-disposition"]).toContain("attachment");
    const body = await res.text();
    const data = JSON.parse(body) as {
      conta: { id: string };
      tabelas: Record<string, { linhas?: Record<string, unknown>[] }>;
    };
    expect(data.conta.id).toBe(idA);
    expect(data.tabelas.tasks.linhas?.map((t) => t.title)).toEqual(["Tarefa da Ana"]);
    expect(data.tabelas.notes.linhas?.map((n) => n.title)).toEqual(["Nota da Ana"]);
    expect(body).not.toContain(idB);
    expect(body).not.toContain("Bia");
    for (const [, t] of Object.entries(data.tabelas)) for (const row of t.linhas ?? []) expect(row.user_id).toBe(idA);
  });
});
