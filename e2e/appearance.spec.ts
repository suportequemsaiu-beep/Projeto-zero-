import { expect, test } from "@playwright/test";
import { createConfirmedUser, signIn } from "./helpers";

test.describe("aparência", () => {
  test("troca de tema aplica na hora, persiste após recarregar e acompanha a conta em outro aparelho", async ({ page, browser }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/aparencia");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "luxury");

    await page.getByTestId("tema-botanical").click();
    await expect(html).toHaveAttribute("data-theme", "botanical");
    await expect(page.getByText("Aparência salva")).toBeVisible();

    await page.getByRole("button", { name: "Escuro" }).click();
    await expect(page.getByText("Aparência salva").first()).toBeVisible();
    await page.getByRole("radio", { name: "Lavanda" }).click();
    await page.getByRole("button", { name: "Grande", exact: true }).click();
    await page.getByLabel("Nenhuma").check();
    // Espera todas as gravações (em fila) terminarem.
    await expect(page.locator("main [aria-busy]").first()).toHaveAttribute("aria-busy", "false");

    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "botanical");
    await expect(html).toHaveAttribute("data-mode", "dark");
    await expect(html).toHaveAttribute("data-accent", "lavanda");
    await expect(html).toHaveAttribute("data-size", "lg");
    await expect(html).toHaveAttribute("data-decor", "none");

    // "Outro aparelho": contexto novo, sem cookies.
    const other = await browser.newContext();
    const page2 = await other.newPage();
    await signIn(page2, user.email, user.password);
    await expect(page2.locator("html")).toHaveAttribute("data-theme", "botanical");
    await expect(page2.locator("html")).toHaveAttribute("data-accent", "lavanda");
    await other.close();
  });

  test("tema de uma conta não vaza para outra conta no mesmo aparelho", async ({ page }) => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    await signIn(page, a.email, a.password);
    await page.goto("/aparencia");
    await page.getByTestId("tema-coquette").click();
    await expect(page.getByText("Aparência salva")).toBeVisible();
    await page.goto("/conta");
    await page.getByRole("button", { name: "Sair deste aparelho" }).click();
    // Espera a saída terminar; senão /entrar ainda vê a sessão e redireciona.
    await expect(page).toHaveURL(/\/entrar\?saiu=1/);
    await signIn(page, b.email, b.password);
    // B nunca escolheu tema: vê o padrão… ou o do cookie do aparelho? A conta
    // de B não tem preferência, então vale o cookie local (preferência do aparelho).
    // O importante: nada da conta A é gravado na conta B.
    await page.goto("/aparencia");
    await page.getByTestId("tema-dark-academia").click();
    await expect(page.getByText("Aparência salva")).toBeVisible();
    await page.goto("/conta");
    await page.getByRole("button", { name: "Sair deste aparelho" }).click();
    // Espera a saída terminar; senão /entrar ainda vê a sessão e redireciona.
    await expect(page).toHaveURL(/\/entrar\?saiu=1/);
    await signIn(page, a.email, a.password);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "coquette");
  });
});
