import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, signIn } from "./helpers";

test.describe("tarefas", () => {
  test("cria com subtarefas, edita, conclui, filtra e persiste", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/tarefas");
    await expect(page.getByText("Nenhuma tarefa pendente")).toBeVisible();

    // Validação: título obrigatório.
    await page.getByRole("button", { name: "Nova tarefa" }).click();
    const sheet = page.getByRole("dialog");
    await sheet.getByRole("button", { name: "Criar tarefa" }).click();
    await expect(sheet.getByText("Dê um título à tarefa.")).toBeVisible();

    await sheet.getByLabel("Título").fill("Comprar presente da Ana");
    await sheet.getByLabel("Descrição").fill("Livro de receitas");
    await sheet.getByLabel("Prioridade").selectOption("high");
    await sheet.getByLabel("Nova subtarefa").fill("Escolher livro");
    await sheet.getByLabel("Nova subtarefa").press("Enter");
    await sheet.getByLabel("Nova subtarefa").fill("Embrulhar");
    await sheet.getByRole("button", { name: "Adicionar subtarefa" }).click();
    await sheet.getByRole("button", { name: "Criar tarefa" }).click();
    await expect(page.getByText("Tarefa criada.")).toBeVisible();

    const item = page.getByTestId("task-item").filter({ hasText: "Comprar presente da Ana" });
    await expect(item).toBeVisible();
    await expect(item).toContainText("0/2");

    // Segunda tarefa para testar busca.
    await page.getByRole("button", { name: "Nova tarefa" }).click();
    await page.getByRole("dialog").getByLabel("Título").fill("Pagar conta de luz");
    await page.getByRole("dialog").getByRole("button", { name: "Criar tarefa" }).click();
    await expect(page.getByTestId("task-item")).toHaveCount(2);

    // Edição + subtarefa concluída.
    await item.getByRole("button", { name: /Comprar presente da Ana/ }).click();
    const edit = page.getByRole("dialog");
    await edit.getByLabel("Título").fill("Comprar presente da Ana Clara");
    await edit.getByRole("checkbox", { name: /Escolher livro/ }).check();
    await edit.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(page.getByText("Tarefa atualizada.")).toBeVisible();
    const renamed = page.getByTestId("task-item").filter({ hasText: "Comprar presente da Ana Clara" });
    await expect(renamed).toContainText("1/2");

    // Busca e filtro por prioridade (via URL).
    await page.getByLabel("Buscar tarefas").fill("luz");
    await page.getByLabel("Buscar tarefas").press("Enter");
    await expect(page).toHaveURL(/q=luz/);
    await expect(page.getByTestId("task-item")).toHaveCount(1);
    await page.goto("/tarefas?prioridade=high");
    await expect(page.getByTestId("task-item")).toHaveCount(1);
    await expect(page.getByTestId("task-item")).toContainText("Ana Clara");
    await page.goto("/tarefas");

    // Concluir (otimista) e ver em "Concluídas".
    await page.getByRole("checkbox", { name: "Concluir “Pagar conta de luz”" }).click();
    await expect(page.getByText("Tarefa concluída.")).toBeVisible();
    await expect(page.getByTestId("task-item")).toHaveCount(1);
    await page.reload();
    await expect(page.getByTestId("task-item")).toHaveCount(1);
    await page.getByRole("button", { name: "Concluídas" }).click();
    await expect(page).toHaveURL(/visao=concluidas/);
    await expect(page.getByTestId("task-item")).toContainText("Pagar conta de luz");

    // Lixeira: mover, restaurar, mover de novo e excluir definitivamente.
    await page.goto("/tarefas");
    await renamed.getByRole("button", { name: /Ana Clara/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Mover para a lixeira" }).click();
    await expect(page.getByText("Tarefa movida para a lixeira.")).toBeVisible();
    await expect(page.getByTestId("task-item")).toHaveCount(0);
    await page.goto("/tarefas?visao=lixeira");
    await expect(page.getByTestId("task-item")).toHaveCount(1);
    await page.getByTestId("task-item").getByRole("button", { name: /Ana Clara/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Restaurar" }).click();
    await expect(page.getByText("Tarefa restaurada.")).toBeVisible();
    await page.goto("/tarefas");
    await expect(page.getByTestId("task-item")).toHaveCount(1);
    await page.getByTestId("task-item").getByRole("button", { name: /Ana Clara/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Mover para a lixeira" }).click();
    await expect(page.getByText("Tarefa movida para a lixeira.")).toBeVisible();
    await page.goto("/tarefas?visao=lixeira");
    await page.getByTestId("task-item").getByRole("button", { name: /Ana Clara/ }).click();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("dialog").getByRole("button", { name: "Excluir definitivamente" }).click();
    await expect(page.getByText("Tarefa excluída definitivamente.")).toBeVisible();
    await page.reload();
    await expect(page.getByTestId("task-item")).toHaveCount(0);
  });

  test("isolamento: outra conta não vê nem altera tarefas alheias", async ({ page, browser }) => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    await signIn(page, a.email, a.password);
    await page.goto("/tarefas");
    await page.getByRole("button", { name: "Nova tarefa" }).click();
    await page.getByRole("dialog").getByLabel("Título").fill("Segredo da conta A");
    await page.getByRole("dialog").getByRole("button", { name: "Criar tarefa" }).click();
    await expect(page.getByTestId("task-item")).toHaveCount(1);

    // B pela interface.
    const ctx = await browser.newContext();
    const pageB = await ctx.newPage();
    await signIn(pageB, b.email, b.password);
    await pageB.goto("/tarefas");
    await expect(pageB.getByText("Nenhuma tarefa pendente")).toBeVisible();
    await expect(pageB.getByText("Segredo da conta A")).toHaveCount(0);
    await ctx.close();

    // B direto na API, com o próprio token (RLS no banco).
    const tokenA = await accessToken(a.email, a.password);
    const tokenB = await accessToken(b.email, b.password);
    const [taskA] = (await (await rest(tokenA, "tasks?select=id,title")).json()) as { id: string }[];
    expect(taskA).toBeTruthy();
    expect(await (await rest(tokenB, `tasks?id=eq.${taskA.id}&select=id`)).json()).toEqual([]);
    const patch = await rest(tokenB, `tasks?id=eq.${taskA.id}`, { method: "PATCH", body: JSON.stringify({ title: "invadido" }) });
    expect(await patch.json()).toEqual([]);
    const del = await rest(tokenB, `tasks?id=eq.${taskA.id}`, { method: "DELETE" });
    expect(await del.json()).toEqual([]);
    // B não consegue criar tarefa em nome de A.
    const forged = await rest(tokenB, "tasks", { method: "POST", body: JSON.stringify({ user_id: (await (await rest(tokenA, "tasks?select=user_id")).json())[0].user_id, title: "forjada" }) });
    expect(forged.status).toBeGreaterThanOrEqual(400);
    const still = (await (await rest(tokenA, `tasks?id=eq.${taskA.id}&select=title`)).json()) as { title: string }[];
    expect(still[0].title).toBe("Segredo da conta A");
  });
});
