import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, seed, signIn, userIdOf } from "./helpers";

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

    // Meta por valor: validação, avanço, correção, pausa e conclusão.
    await page.getByRole("button", { name: "Nova meta" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Meta", { exact: true }).fill("Correr 100 km");
    await dlg.getByRole("radio", { name: /Por valor/ }).check();
    await dlg.getByRole("button", { name: "Criar meta" }).click();
    await expect(dlg.getByText("Informe o alvo.").first()).toBeVisible();
    // Nada do que foi digitado se perde após o erro.
    await expect(dlg.getByLabel("Meta", { exact: true })).toHaveValue("Correr 100 km");
    await expect(dlg.getByRole("radio", { name: /Por valor/ })).toBeChecked();
    await dlg.getByLabel("Alvo").fill("100");
    await dlg.getByLabel("Unidade").fill("km");
    await dlg.getByLabel("Prazo (opcional)").fill("2099-01-31");
    await dlg.getByRole("button", { name: "Criar meta" }).click();
    const run = page.getByTestId("goal-card").filter({ hasText: "Correr 100 km" });
    await expect(run.getByTestId("goal-progress")).toHaveText("0%");
    await run.getByRole("button").click();
    dlg = page.getByRole("dialog");
    page.once("dialog", (d) => d.accept("12,5"));
    await dlg.getByRole("button", { name: "Registrar avanço" }).click();
    await expect(run.getByTestId("goal-progress")).toHaveText("12%");
    await expect(run.getByTestId("goal-value")).toHaveText("12,5 de 100 km");
    // Correção para baixo não pode deixar o total negativo.
    page.once("dialog", (d) => d.accept("50"));
    await dlg.getByRole("button", { name: "Corrigir para baixo" }).click();
    await expect(page.getByText(/negativ/i).first()).toBeVisible();
    page.once("dialog", (d) => d.accept("2,5"));
    await dlg.getByRole("button", { name: "Corrigir para baixo" }).click();
    await expect(run.getByTestId("goal-value")).toHaveText("10 de 100 km");
    await dlg.getByRole("button", { name: "Pausar" }).click();
    await expect(page.getByText("Meta pausada.")).toBeVisible();
    await expect(run).toContainText("Pausada");
    await dlg.getByRole("button", { name: "Retomar" }).click();
    await expect(page.getByText("Meta retomada.")).toBeVisible();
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

  test("isolamento de metas, etapas e progresso", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const g = await seed.goal(ta, "Meta de A");
    expect(await (await rest(tb, `goals?id=eq.${g.id}`)).json()).toEqual([]);
    for (const uid of [userIdOf(ta), userIdOf(tb)]) {
      const step = await rest(tb, "goal_milestones", { method: "POST", body: JSON.stringify({ goal_id: g.id, user_id: uid, title: "intrusa" }) });
      expect(step.status).toBeGreaterThanOrEqual(400);
      const entry = await rest(tb, "goal_progress_entries", {
        method: "POST",
        body: JSON.stringify({ goal_id: g.id, user_id: uid, direction: "increase", amount: 1, client_operation_id: crypto.randomUUID() }),
      });
      expect(entry.status).toBeGreaterThanOrEqual(400);
    }
    expect(await (await rest(tb, `goals?id=eq.${g.id}`, { method: "PATCH", body: JSON.stringify({ title: "x" }) })).json()).toEqual([]);
    const still = (await (await rest(ta, `goals?id=eq.${g.id}&select=title`)).json()) as { title: string }[];
    expect(still[0].title).toBe("Meta de A");
  });
});
