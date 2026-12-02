import { expect, test } from "@playwright/test";
import { createConfirmedUser, signIn } from "./helpers";

const PAGES = [
  "/inicio",
  "/agenda",
  "/agenda?visao=semana",
  "/agenda?visao=dia",
  "/tarefas",
  "/habitos",
  "/metas",
  "/anotacoes",
  "/anotacoes/nova",
  "/financas",
  "/financas/lancamentos",
  "/financas/contas",
  "/financas/orcamentos",
  "/financas/reservas",
  "/financas/categorias",
  "/aparencia",
  "/conta",
  "/mais",
];

test.describe("layout responsivo @tablet @desktop", () => {
  test("todas as páginas sem rolagem horizontal e com navegação adequada ao tamanho", async ({ page }, info) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.locator("main h1").first()).toBeAttached();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `rolagem horizontal em ${path}`).toBeLessThanOrEqual(1);
    }
    const width = page.viewportSize()!.width;
    if (width < 768) await expect(page.getByRole("navigation", { name: "Navegação principal" })).toBeVisible();
    else await expect(page.getByRole("link", { name: "Hábitos" }).first()).toBeVisible();
    info.annotations.push({ type: "viewport", description: String(width) });
  });

  test("temas aplicam em telas maiores sem quebrar o layout", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    for (const theme of ["coquette", "dark-academia", "botanical", "luxury"]) {
      await page.goto("/aparencia");
      await page.getByTestId(`tema-${theme}`).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.goto("/financas");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("PWA e privacidade @desktop", () => {
  test("manifest válido e service worker não guarda páginas privadas", async ({ page, request }) => {
    const manifest = await (await request.get("/manifest.webmanifest")).json();
    expect(manifest).toMatchObject({ lang: "pt-BR", display: "standalone", start_url: "/inicio" });
    expect(manifest.icons.some((i: { sizes: string }) => i.sizes === "512x512")).toBe(true);
    const sw = await request.get("/sw.js");
    expect(sw.ok()).toBe(true);
    expect(sw.headers()["cache-control"]).toContain("no-cache");

    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/tarefas");
    await page.waitForFunction(() => navigator.serviceWorker?.controller !== undefined, null, { timeout: 15_000 }).catch(() => undefined);
    await page.reload();
    await page.goto("/financas");
    const cached = await page.evaluate(async () => {
      const out: string[] = [];
      for (const key of await caches.keys()) {
        const c = await caches.open(key);
        for (const req of await c.keys()) out.push(new URL(req.url).pathname);
      }
      return out;
    });
    const privatePaths = cached.filter((p) => !p.startsWith("/_next/static/") && !p.startsWith("/icons/") && p !== "/offline");
    expect(privatePaths, "páginas privadas no cache do service worker").toEqual([]);
  });

  test("respostas autenticadas não são cacheáveis e sair impede voltar aos dados", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    const res = await page.goto("/tarefas");
    expect(res!.headers()["cache-control"]).toContain("no-store");
    await page.goto("/conta");
    await page.getByRole("button", { name: "Sair deste aparelho" }).click();
    await expect(page).toHaveURL(/\/entrar/);
    await page.goBack();
    await page.reload();
    await expect(page).toHaveURL(/\/entrar/);
  });

  test("cabeçalhos de segurança", async ({ request }) => {
    const res = await request.get("/entrar");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBeTruthy();
  });
});
