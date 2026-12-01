import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, signIn } from "./helpers";

test.describe("metas", () => {
  test("meta por etapas, meta manual, concluir e arquivar", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/metas");
    await expect(page.getByText("Nenhuma meta em andamento")).toBeVisible();

    await page.getByRole("button", { name: "Nova meta" }).click();
    let dlg = page.getByRole("dialog");
    await dlg.getByLabel("Meta", { exact: true }).fill("Ler 12 livros");
    for (const s of ["Escolher lista", "Ler o primeiro", "Ler o segundo", "Ler o terceiro"]) {
      await dlg.getByLabel("Nova etapa").fill(s);
      await dlg.getByLabel("Nova etapa").press("Enter");
    }
    await dlg.getByRole("button", { name: "Criar meta" }).click();
    await expect(page.getByText("Meta criada.")).toBeVisible();
    const card = page.getByTestId("goal-card").filter({ hasText: "Ler 12 livros" });
    await expect(card.getByTestId("goal-progress")).toHaveText("0%");

    await card.getByRole("button").click();
    dlg = page.getByRole("dialog");
    await dlg.getByRole("checkbox", { name: "Escolher lista" }).check();
    await expect(card.getByTestId("goal-progress")).toHaveText("25%");
    await dlg.getByLabel("Nova etapa").fill("Ler o quarto");
    await dlg.getByRole("button", { name: "Adicionar etapa" }).click();
    await expect(card.getByTestId("goal-progress")).toHaveText("20%");
    await dlg.getByRole("button", { name: "Fechar" }).click();
    await page.reload();
    await expect(card.getByTestId("goal-progress")).toHaveText("20%");

    // Meta manual com prazo.
    await page.getByRole("button", { name: "Nova meta" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Meta", { exact: true }).fill("Correr 5 km");
    await dlg.getByRole("radio", { name: "Percentual manual" }).check();
    await dlg.getByLabel("Progresso atual (%)").fill("150");
    await dlg.getByRole("button", { name: "Criar meta" }).click();
    await expect(dlg.getByText("Entre 0 e 100.")).toBeVisible();
    // Nada do que foi digitado se perde após o erro.
    await expect(dlg.getByLabel("Meta", { exact: true })).toHaveValue("Correr 5 km");
    await expect(dlg.getByRole("radio", { name: "Percentual manual" })).toBeChecked();
    await dlg.getByLabel("Progresso atual (%)").fill("30");
    await dlg.getByLabel("Prazo (opcional)").fill("2099-01-31");
    await dlg.getByRole("button", { name: "Criar meta" }).click();
    const run = page.getByTestId("goal-card").filter({ hasText: "Correr 5 km" });
    await expect(run.getByTestId("goal-progress")).toHaveText("30%");
    await run.getByRole("button").click();
    await page.getByRole("dialog").getByRole("button", { name: "+10%" }).click();
    await expect(run.getByTestId("goal-progress")).toHaveText("40%");
    await page.getByRole("dialog").getByRole("button", { name: "Marcar como concluída" }).click();
    await expect(page.getByText("Meta concluída. Parabéns!")).toBeVisible();
    await page.goto("/metas?visao=concluidas");
    await expect(page.getByTestId("goal-card")).toHaveCount(1);
    await expect(page.getByTestId("goal-progress")).toHaveText("100%");

    await page.goto("/metas");
    await card.getByRole("button").click();
    await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click();
    await expect(page.getByText("Meta arquivada.")).toBeVisible();
    await expect(page.getByTestId("goal-card")).toHaveCount(0);
    await page.goto("/metas?visao=arquivadas");
    await expect(page.getByTestId("goal-card")).toContainText("Ler 12 livros");
  });

  test("isolamento de metas e etapas", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const [g] = await (await rest(ta, "goals", { method: "POST", body: JSON.stringify({ title: "Meta de A" }) })).json();
    expect(await (await rest(tb, `goals?id=eq.${g.id}`)).json()).toEqual([]);
    const forged = await rest(tb, "goal_steps", { method: "POST", body: JSON.stringify({ goal_id: g.id, title: "intrusa" }) });
    expect(forged.status).toBeGreaterThanOrEqual(400);
    expect(await (await rest(tb, `goals?id=eq.${g.id}`, { method: "PATCH", body: JSON.stringify({ title: "x" }) })).json()).toEqual([]);
  });
});
