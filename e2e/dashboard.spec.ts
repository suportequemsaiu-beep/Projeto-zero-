import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, seed, signIn, todaySP } from "./helpers";

test.describe("painel", () => {
  test("mostra dados reais de hoje e permite concluir tarefa e hábito", async ({ page }) => {
    const user = await createConfirmedUser({ name: "Marina Souza" });
    const token = await accessToken(user.email, user.password);
    await seed.task(token, { title: "Ligar para o banco", due_date: todaySP() });
    await seed.task(token, { title: "Tarefa sem prazo" });
    await seed.habit(token, "Alongar");
    await seed.note(token, "Ideia do dia", "...");

    await signIn(page, user.email, user.password);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Marina");
    await expect(page.getByTestId("today-task")).toHaveCount(1);
    await expect(page.getByTestId("today-task")).toContainText("Ligar para o banco");
    await expect(page.getByText("Ideia do dia")).toBeVisible();
    // Finanças fora da beta: o painel não mostra valores financeiros.
    await expect(page.getByTestId("home-balance")).toHaveCount(0);

    await page.getByRole("checkbox", { name: "Concluir “Ligar para o banco”" }).check();
    await page.getByTestId("today-habit").getByRole("checkbox").check();
    await page.waitForTimeout(700);
    await page.reload();
    await expect(page.getByTestId("today-task")).toHaveCount(0);
    await expect(page.getByTestId("today-habit").getByRole("checkbox")).toBeChecked();
  });

  test("conta nova vê painel vazio com orientações, sem dados de outras contas", async ({ page }) => {
    const other = await createConfirmedUser();
    const t = await accessToken(other.email, other.password);
    await seed.task(t, { title: "Tarefa de outra pessoa", due_date: todaySP() });
    await seed.note(t, "Nota de outra pessoa", "privado");
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await expect(page.getByText("Nada para hoje.")).toBeVisible();
    await expect(page.getByText("Nenhuma anotação ainda.")).toBeVisible();
    await expect(page.getByText("Tarefa de outra pessoa")).toHaveCount(0);
    await expect(page.getByText("Nota de outra pessoa")).toHaveCount(0);
  });

  test("Finanças aparece como em preparação, sem formulários", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/financas");
    await expect(page.getByTestId("finance-unavailable")).toContainText("Em preparação");
    await expect(page.locator("main form")).toHaveCount(0);
  });
});
