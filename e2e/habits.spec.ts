import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, seed, signIn, todaySP, userIdOf } from "./helpers";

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

    // Dias antes do início do hábito não podem ser marcados.
    await page.getByRole("link", { name: "Semana anterior" }).click();
    await expect(page).toHaveURL(/semana=/);
    await expect(card.locator(".habit-day").last()).toBeDisabled();
    await page.goto("/habitos");

    // Hábito que começou há duas semanas: corrige um dia passado e volta.
    await seed.habit(await accessToken(user.email, user.password), "Caminhar", todaySP(-14));
    await page.reload();
    const walk = page.getByTestId("habit-card").filter({ hasText: "Caminhar" });
    await page.getByRole("link", { name: "Semana anterior" }).click();
    await expect(page).toHaveURL(/semana=/);
    const pastDay = walk.locator(".habit-day").last();
    await pastDay.click();
    await expect(pastDay).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("habit-list")).toHaveAttribute("aria-busy", "false");
    await page.reload();
    await expect(walk.locator(".habit-day").last()).toHaveAttribute("aria-pressed", "true");
    await walk.locator(".habit-day").last().click();
    await expect(walk.locator(".habit-day").last()).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("habit-list")).toHaveAttribute("aria-busy", "false");
    await page.reload();
    await expect(walk.locator(".habit-day").last()).toHaveAttribute("aria-pressed", "false");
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
    await expect(page.getByTestId("habit-card")).toHaveCount(2);
    await page.getByRole("link", { name: "Arquivados" }).click();
    await expect(page.getByTestId("habit-card")).toHaveCount(1);
    await expect(page.getByTestId("habit-card")).toContainText("Beber água");
  });

  test("isolamento de hábitos, programações e registros entre contas", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const h = await seed.habit(ta, "Meditar");
    expect(await (await rest(tb, `habits?id=eq.${h.id}`)).json()).toEqual([]);
    expect(await (await rest(tb, "habit_schedule_versions?select=id")).json()).toEqual([]);
    const checkin = (uid: string) => ({
      habit_id: h.id,
      user_id: uid,
      schedule_version_id: h.versionId,
      performed_on: todaySP(),
      client_operation_id: crypto.randomUUID(),
    });
    // B não pode registrar no hábito de A: em nome de A (RLS) nem no próprio nome (FK composta).
    for (const uid of [userIdOf(ta), userIdOf(tb)]) {
      const forged = await rest(tb, "habit_checkins", { method: "POST", body: JSON.stringify(checkin(uid)) });
      expect(forged.status).toBeGreaterThanOrEqual(400);
    }
    const own = await rest(ta, "habit_checkins", { method: "POST", body: JSON.stringify(checkin(userIdOf(ta))) });
    expect(own.status).toBe(201);
    expect(await (await rest(tb, "habit_checkins?select=id")).json()).toEqual([]);
    expect(await (await rest(tb, `habits?id=eq.${h.id}`, { method: "DELETE" })).json()).toEqual([]);
    expect(await (await rest(tb, `habit_checkins?habit_id=eq.${h.id}`, { method: "PATCH", body: JSON.stringify({ voided_at: new Date().toISOString() }) })).json()).toEqual([]);
    expect((await (await rest(ta, "habit_checkins?select=id&voided_at=is.null")).json()).length).toBe(1);
  });
});
