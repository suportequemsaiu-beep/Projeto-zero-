import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, seed, signIn, todaySP } from "./helpers";

test.describe("itens antes não cobertos", () => {
  test("dados de outro aparelho aparecem ao voltar para o app (foco), sem recarregar", async ({ page }) => {
    const user = await createConfirmedUser();
    const token = await accessToken(user.email, user.password);
    await page.clock.install();
    await signIn(page, user.email, user.password);
    await page.goto("/tarefas");
    await expect(page.getByText("Nenhuma tarefa pendente")).toBeVisible();

    // "Outro aparelho" cria uma tarefa direto pela API.
    await seed.task(token, { title: "Criada no tablet" });

    // Antes do intervalo mínimo, voltar o foco não recarrega.
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.waitForTimeout(500);
    await expect(page.getByTestId("task-item")).toHaveCount(0);

    // Depois do intervalo, o foco traz os dados novos (router.refresh).
    await page.clock.fastForward(16_000);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(page.getByTestId("task-item")).toContainText("Criada no tablet");
  });

  test("hábitos: algumas vezes por semana, a cada N dias e mudança de frequência pela interface", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/habitos");

    // X vezes por semana.
    await page.getByRole("button", { name: "Novo hábito" }).click();
    let dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome do hábito").fill("Academia");
    await dlg.getByLabel("Frequência").selectOption("weekly");
    await dlg.getByLabel("Vezes por semana").fill("3");
    await dlg.getByRole("button", { name: "Criar hábito" }).click();
    await expect(page.getByText("Hábito criado.")).toBeVisible();
    const gym = page.getByTestId("habit-card").filter({ hasText: "Academia" });
    await expect(gym).toContainText("3× por semana");
    await expect(gym).toContainText("0 de 3 nesta semana");
    await gym.locator(".habit-day[data-today]").click();
    await expect(gym).toContainText("1 de 3 nesta semana");
    await expect(page.getByTestId("habit-list")).toHaveAttribute("aria-busy", "false");

    // A cada N dias: validação e criação.
    await page.getByRole("button", { name: "Novo hábito" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome do hábito").fill("Regar plantas");
    await dlg.getByLabel("Frequência").selectOption("interval");
    await dlg.getByLabel("A cada quantos dias").fill("1");
    await dlg.getByRole("button", { name: "Criar hábito" }).click();
    await expect(dlg.getByLabel("A cada quantos dias")).toBeVisible(); // continua aberto com erro
    await expect(dlg.getByText("Use 2 dias ou mais.")).toBeVisible();
    // Regressão: depois do erro, a frequência escolhida continua valendo (antes voltava para "Todos os dias").
    await expect(dlg.getByLabel("Frequência")).toHaveValue("interval");
    await dlg.getByLabel("A cada quantos dias").fill("3");
    await dlg.getByRole("button", { name: "Criar hábito" }).click();
    await expect(dlg).toBeHidden();
    const plants = page.getByTestId("habit-card").filter({ hasText: "Regar plantas" });
    await expect(plants).toContainText("A cada 3 dias");
    // Começa hoje: hoje é dia previsto e pode ser marcado.
    await plants.locator(".habit-day[data-today]").click();
    await expect(plants.locator(".habit-day[data-today]")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("habit-list")).toHaveAttribute("aria-busy", "false");

    // Mudança de frequência preserva o histórico já registrado.
    await page.reload();
    await gym.getByRole("button", { name: /Academia/ }).first().click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Frequência").selectOption("daily");
    await dlg.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(page.getByText("Hábito atualizado.")).toBeVisible();
    await expect(gym).toContainText("Todos os dias");
    await expect(gym.locator(".habit-day[data-today]")).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(gym).toContainText("Todos os dias");
    await expect(gym.locator(".habit-day[data-today]")).toHaveAttribute("aria-pressed", "true");
  });

  test("hábito com início antigo: frequência nova vale só daqui para a frente", async ({ page }) => {
    const user = await createConfirmedUser();
    const token = await accessToken(user.email, user.password);
    await seed.habit(token, "Meditar", todaySP(-30));
    await signIn(page, user.email, user.password);
    await page.goto("/habitos");
    const card = page.getByTestId("habit-card").filter({ hasText: "Meditar" });
    await card.getByRole("button", { name: /Meditar/ }).first().click();
    const dlg = page.getByRole("dialog");
    await dlg.getByLabel("Frequência").selectOption("interval");
    await dlg.getByLabel("A cada quantos dias").fill("7");
    await dlg.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(page.getByText("Hábito atualizado.")).toBeVisible();
    await expect(card).toContainText("A cada 7 dias");
    // Semana anterior continua com a programação antiga (todos os dias previstos, marcáveis).
    await page.getByRole("link", { name: "Semana anterior" }).click();
    await expect(card.locator(".habit-day").first()).toBeEnabled();
    await expect(card.locator(".habit-day").last()).toBeEnabled();
  });
});

test("evento: dia inteiro e repetição continuam valendo depois de um erro de validação", async ({ page }) => {
  const user = await createConfirmedUser();
  const token = await accessToken(user.email, user.password);
  await signIn(page, user.email, user.password);
  await page.goto("/agenda?visao=dia&data=2030-03-04");
  await page.getByRole("button", { name: "Adicionar evento" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.getByLabel("Dia inteiro").check();
  await dlg.getByLabel("Repetir", { exact: true }).selectOption("weekly");
  await dlg.getByRole("button", { name: "Criar evento" }).click(); // sem título → erro
  await expect(dlg.getByText("Dê um título ao evento.")).toBeVisible();
  await expect(dlg.getByLabel("Dia inteiro")).toBeChecked();
  await expect(dlg.getByLabel("Repetir", { exact: true })).toHaveValue("weekly");
  await dlg.getByLabel("Título").fill("Feira");
  await dlg.getByRole("button", { name: "Criar evento" }).click();
  await expect(dlg).toBeHidden();
  const [ev] = (await (
    await rest(token, "calendar_events?select=is_all_day,event_recurrence_rules(frequency)")
  ).json()) as { is_all_day: boolean; event_recurrence_rules: { frequency: string } | null }[];
  expect(ev).toEqual({ is_all_day: true, event_recurrence_rules: { frequency: "weekly" } });
});

test.describe("PWA @desktop", () => {
  test("sem rede, a navegação mostra a página Sem conexão (sem dados privados)", async ({ page, context }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/inicio");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    // Garante que a página atual é controlada pelo service worker.
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await context.setOffline(true);
    await page.goto("/tarefas").catch(() => {});
    await expect(page.getByRole("heading", { name: "Você está sem conexão" })).toBeVisible();
    await expect(page.getByText("Nenhuma tarefa")).toHaveCount(0);
    await context.setOffline(false);
  });
});

test("tarefa: prioridade escolhida continua valendo depois de um erro de validação", async ({ page }) => {
  const user = await createConfirmedUser();
  const token = await accessToken(user.email, user.password);
  await signIn(page, user.email, user.password);
  await page.goto("/tarefas");
  await page.getByRole("button", { name: "Nova tarefa" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.getByLabel("Prioridade").selectOption("high");
  await dlg.getByRole("button", { name: "Criar tarefa" }).click(); // sem título → erro
  await expect(dlg.getByText("Dê um título à tarefa.")).toBeVisible();
  await expect(dlg.getByLabel("Prioridade")).toHaveValue("high");
  await dlg.getByLabel("Título").fill("Pagar conta de luz");
  await dlg.getByRole("button", { name: "Criar tarefa" }).click();
  await expect(dlg).toBeHidden();
  const [t] = (await (await rest(token, "tasks?select=priority")).json()) as { priority: string }[];
  expect(t.priority).toBe("high");
});
