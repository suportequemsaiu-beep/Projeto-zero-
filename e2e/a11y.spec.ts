import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { accessToken, createConfirmedUser, seed, signIn, todaySP } from "./helpers";

// Acessibilidade automatizada (axe-core, regras WCAG 2.1 A/AA) nas páginas
// principais, com e sem dados, e com um formulário aberto.
async function audit(page: Page, label: string) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const summary = r.violations.map((v) => `${label}: ${v.id} (${v.impact}) → ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
  expect(summary, summary.join("\n")).toEqual([]);
}

test.describe("acessibilidade @desktop", () => {
  test("páginas públicas", async ({ page }) => {
    for (const path of ["/entrar", "/cadastro", "/recuperar-senha", "/privacidade", "/offline"]) {
      await page.goto(path);
      await audit(page, path);
    }
  });

  test("páginas autenticadas, com dados e com formulário aberto", async ({ page }) => {
    const user = await createConfirmedUser();
    const token = await accessToken(user.email, user.password);
    await seed.task(token, { title: "Tarefa a11y" });
    await seed.habit(token, "Hábito a11y", todaySP(-3));
    await signIn(page, user.email, user.password);
    for (const path of ["/inicio", "/tarefas", "/habitos", "/metas", "/anotacoes", "/agenda", "/agenda?visao=semana", "/agenda?visao=dia", "/financas", "/conta", "/aparencia", "/mais"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await audit(page, path);
    }
    await page.goto("/tarefas");
    await page.getByRole("button", { name: "Nova tarefa" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await audit(page, "/tarefas (formulário)");

    // Modo escuro (preferência "automático" segue o sistema).
    await page.emulateMedia({ colorScheme: "dark" });
    for (const path of ["/inicio", "/tarefas", "/habitos", "/agenda", "/anotacoes"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await audit(page, `${path} (escuro)`);
    }
  });
});
