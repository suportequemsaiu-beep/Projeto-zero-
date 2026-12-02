import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, signIn } from "./helpers";

function todaySP(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

test.describe("painel", () => {
  test("mostra dados reais de hoje e permite concluir tarefa e hábito", async ({ page }) => {
    const user = await createConfirmedUser({ name: "Marina Souza" });
    const token = await accessToken(user.email, user.password);
    const today = todaySP();
    await rest(token, "tasks", { method: "POST", body: JSON.stringify({ title: "Ligar para o banco", due_date: today }) });
    await rest(token, "tasks", { method: "POST", body: JSON.stringify({ title: "Tarefa sem prazo" }) });
    await rest(token, "habits", { method: "POST", body: JSON.stringify({ title: "Alongar" }) });
    const [acc] = await (await rest(token, "financial_accounts", { method: "POST", body: JSON.stringify({ name: "Banco", opening_balance: "250.75" }) })).json();
    expect(acc.id).toBeTruthy();
    await rest(token, "notes", { method: "POST", body: JSON.stringify({ title: "Ideia do dia", content: "..." }) });

    await signIn(page, user.email, user.password);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Marina");
    await expect(page.getByTestId("today-task")).toHaveCount(1);
    await expect(page.getByTestId("today-task")).toContainText("Ligar para o banco");
    await expect(page.getByTestId("home-balance")).toHaveText("R$ 250,75");
    await expect(page.getByText("Ideia do dia")).toBeVisible();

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
    await rest(t, "tasks", { method: "POST", body: JSON.stringify({ title: "Tarefa de outra pessoa", due_date: todaySP() }) });
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await expect(page.getByText("Nada para hoje.")).toBeVisible();
    await expect(page.getByText("Cadastre uma conta")).toBeVisible();
    await expect(page.getByText("Tarefa de outra pessoa")).toHaveCount(0);
  });
});
