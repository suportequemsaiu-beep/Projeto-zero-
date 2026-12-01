import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, signIn } from "./helpers";

test.describe("hábitos", () => {
  test("cria, marca hoje, corrige dia passado, quantidade, pausa e arquiva", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/habitos");
    await expect(page.getByText("Nenhum hábito ainda")).toBeVisible();

    await page.getByRole("button", { name: "Novo hábito" }).click();
    let dlg = page.getByRole("dialog");
    await dlg.getByLabel("Frequência").selectOption("custom");
    await dlg.getByRole("button", { name: "Criar hábito" }).click();
    await expect(dlg.getByText("Dê um nome ao hábito.")).toBeVisible();
    await expect(dlg.getByText("Escolha pelo menos um dia.")).toBeVisible();
    await dlg.getByLabel("Frequência").selectOption("daily");
    await dlg.getByLabel("Nome do hábito").fill("Ler 10 páginas");
    await dlg.getByRole("button", { name: "Criar hábito" }).click();
    await expect(page.getByText("Hábito criado.")).toBeVisible();

    const card = page.getByTestId("habit-card").filter({ hasText: "Ler 10 páginas" });
    const days = card.getByRole("group").getByRole("button");
    await expect(days).toHaveCount(7);
    const todayBtn = card.locator(".habit-day[data-today]");
    await todayBtn.click();
    await expect(todayBtn).toHaveAttribute("aria-pressed", "true");
    await expect(card.getByTestId("habit-streak")).toHaveText("1");
    await expect(page.getByTestId("habit-list")).toHaveAttribute("aria-busy", "false");
    await page.reload();
    await expect(card.locator(".habit-day[data-today]")).toHaveAttribute("aria-pressed", "true");

    // Semana anterior: corrige um dia passado e volta.
    await page.getByRole("link", { name: "Semana anterior" }).click();
    await expect(page).toHaveURL(/semana=/);
    const pastDay = card.locator(".habit-day").last();
    await pastDay.click();
    await expect(pastDay).toHaveAttribute("aria-pressed", "true");
    await pastDay.click();
    await expect(pastDay).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("habit-list")).toHaveAttribute("aria-busy", "false");
    await page.reload();
    await expect(card.locator(".habit-day").last()).toHaveAttribute("aria-pressed", "false");
    await page.goto("/habitos");

    // Hábito de quantidade.
    await page.getByRole("button", { name: "Novo hábito" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome do hábito").fill("Beber água");
    await dlg.getByRole("radio", { name: "Quantidade" }).check();
    await dlg.getByLabel("Meta por dia").fill("8");
    await dlg.getByLabel("Unidade").fill("copos");
    await dlg.getByRole("button", { name: "Criar hábito" }).click();
    await expect(page.getByText("Hábito criado.")).toBeVisible();
    const water = page.getByTestId("habit-card").filter({ hasText: "Beber água" });
    await water.locator(".habit-day[data-today]").click();
    await page.getByRole("dialog").getByLabel(/Quantidade/).fill("5");
    await page.getByRole("dialog").getByRole("button", { name: "Salvar" }).click();
    await expect(water.locator(".habit-day[data-today]")).toHaveAttribute("data-partial", "true");
    await water.locator(".habit-day[data-today]").click();
    await page.getByRole("dialog").getByLabel(/Quantidade/).fill("8");
    await page.getByRole("dialog").getByRole("button", { name: "Salvar" }).click();
    await expect(water.locator(".habit-day[data-today]")).toHaveAttribute("data-done", "true");
    await expect(page.getByTestId("habit-list")).toHaveAttribute("aria-busy", "false");
    await page.reload();
    await expect(water.locator(".habit-day[data-today]")).toHaveAttribute("data-done", "true");

    // Pausar e arquivar.
    await water.getByRole("button", { name: /Beber água/ }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: "Pausar" }).click();
    await expect(page.getByText("Hábito pausado.")).toBeVisible();
    await expect(water).toContainText("pausado");
    await expect(page.getByRole("dialog").getByRole("button", { name: "Retomar" })).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click();
    await expect(page.getByText("Hábito arquivado.")).toBeVisible();
    await expect(page.getByTestId("habit-card")).toHaveCount(1);
    await page.getByRole("link", { name: "Arquivados" }).click();
    await expect(page.getByTestId("habit-card")).toHaveCount(1);
    await expect(page.getByTestId("habit-card")).toContainText("Beber água");
  });

  test("isolamento de hábitos e registros entre contas", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const [h] = await (await rest(ta, "habits", { method: "POST", body: JSON.stringify({ title: "Meditar" }) })).json();
    expect(h.id).toBeTruthy();
    expect(await (await rest(tb, `habits?id=eq.${h.id}`)).json()).toEqual([]);
    // B não pode registrar no hábito de A (FK composta + RLS).
    const forged = await rest(tb, "habit_entries", { method: "POST", body: JSON.stringify({ habit_id: h.id, entry_date: "2026-11-30" }) });
    expect(forged.status).toBeGreaterThanOrEqual(400);
    await rest(ta, "habit_entries", { method: "POST", body: JSON.stringify({ habit_id: h.id, entry_date: "2026-11-30" }) });
    expect(await (await rest(tb, "habit_entries?select=id")).json()).toEqual([]);
    expect(await (await rest(tb, `habits?id=eq.${h.id}`, { method: "DELETE" })).json()).toEqual([]);
    expect((await (await rest(ta, "habit_entries?select=id")).json()).length).toBe(1);
  });
});
