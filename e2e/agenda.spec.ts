import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, seed, signIn, userIdOf } from "./helpers";

// 04/03/2030 é segunda-feira.
const DAY = "2030-03-04";

test.describe("agenda", () => {
  test("cria evento, vê no dia/semana/mês, conflito, recorrência, edita e exclui", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto(`/agenda?visao=dia&data=${DAY}`);
    await expect(page.getByText("Dia livre")).toBeVisible();

    await page.getByRole("button", { name: "Adicionar evento" }).click();
    let dlg = page.getByRole("dialog");
    await dlg.getByLabel("Título").fill("Dentista");
    await dlg.getByLabel("Hora de início").fill("14:00");
    await dlg.getByLabel("Hora de término").fill("13:00");
    await dlg.getByRole("button", { name: "Criar evento" }).click();
    await expect(dlg.getByText("O término precisa ser depois do início.")).toBeVisible();
    await expect(dlg.getByLabel("Título")).toHaveValue("Dentista");
    await dlg.getByLabel("Hora de término").fill("15:00");
    await dlg.getByLabel("Local").fill("Rua das Flores, 10");
    await dlg.getByRole("button", { name: "Criar evento" }).click();
    await expect(page.getByText("Evento criado.")).toBeVisible();
    await expect(page.getByTestId("agenda-event")).toContainText("14:00 – 15:00");

    // Conflito: aviso sem bloquear.
    await page.getByRole("button", { name: "Novo evento" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Título").fill("Reunião");
    await dlg.getByLabel("Hora de início").fill("14:30");
    await dlg.getByLabel("Hora de término").fill("16:00");
    await dlg.getByRole("button", { name: "Criar evento" }).click();
    await expect(page.getByText(/coincide com “Dentista”/)).toBeVisible();
    await expect(page.getByTestId("agenda-event")).toHaveCount(2);
    await expect(page.getByText("conflito de horário")).toHaveCount(2);

    // Evento semanal de dia inteiro.
    await page.getByRole("button", { name: "Novo evento" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Título").fill("Feira");
    await dlg.getByLabel("Dia inteiro").check();
    await dlg.getByLabel("Repetir", { exact: true }).selectOption("weekly");
    await dlg.getByRole("button", { name: "Criar evento" }).click();
    await expect(page.getByText("Evento criado.", { exact: true }).last()).toBeVisible();
    await expect(dlg).toBeHidden();
    await page.goto(`/agenda?visao=dia&data=2030-03-25`);
    await expect(page.getByTestId("agenda-event")).toHaveCount(1);
    await expect(page.getByTestId("agenda-event")).toContainText("Feira");
    await expect(page.getByTestId("agenda-event")).toContainText("Dia inteiro");

    // Semana e mês.
    await page.goto(`/agenda?visao=semana&data=${DAY}`);
    await expect(page.getByTestId("agenda-event")).toHaveCount(3);
    await page.goto(`/agenda?visao=mes&data=${DAY}`);
    await expect(page.getByRole("heading", { name: "março de 2030" })).toBeVisible();
    await expect(page.getByRole("gridcell", { name: /4 de março, 3 itens/ })).toBeVisible();
    await page.getByRole("link", { name: "Próximo" }).click();
    await expect(page.getByRole("heading", { name: "abril de 2030" })).toBeVisible();

    // Editar e excluir.
    await page.goto(`/agenda?visao=dia&data=${DAY}`);
    await page.getByRole("button", { name: /Dentista/ }).click();
    dlg = page.getByRole("dialog");
    await expect(dlg.getByLabel("Hora de início")).toHaveValue("14:00");
    await dlg.getByLabel("Título").fill("Dentista (retorno)");
    await dlg.getByLabel("Hora de início").fill("10:00");
    await dlg.getByLabel("Hora de término").fill("11:00");
    await dlg.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(page.getByText("Evento atualizado.")).toBeVisible();
    await expect(page.getByText("conflito de horário")).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId("agenda-event").filter({ hasText: "Dentista (retorno)" })).toContainText("10:00 – 11:00");
    await page.getByRole("button", { name: /Reunião/ }).click();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("dialog").getByRole("button", { name: "Excluir evento" }).click();
    await expect(page.getByText("Evento excluído.")).toBeVisible();
    await expect(page.getByTestId("agenda-event")).toHaveCount(2);
  });

  test("tarefas com prazo aparecem na agenda e podem ser concluídas", async ({ page }) => {
    const user = await createConfirmedUser();
    const token = await accessToken(user.email, user.password);
    await seed.task(token, { title: "Enviar relatório", due_date: DAY });
    await signIn(page, user.email, user.password);
    await page.goto(`/agenda?visao=dia&data=${DAY}`);
    const task = page.getByTestId("agenda-task");
    await expect(task).toContainText("Enviar relatório");
    await task.getByRole("checkbox").check();
    await expect(task.getByRole("checkbox")).toBeChecked();
    await page.waitForTimeout(500);
    await page.goto("/tarefas?visao=concluidas");
    await expect(page.getByTestId("task-item")).toContainText("Enviar relatório");
  });

  test("isolamento de eventos e lembretes", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const e = await seed.event(ta, "Consulta", "2030-03-04T12:00:00Z", "2030-03-04T13:00:00Z");
    expect(await (await rest(tb, "calendar_events?select=id")).json()).toEqual([]);
    // Lembrete no evento de A: em nome de A (RLS) e em nome de B (FK composta).
    for (const uid of [userIdOf(ta), userIdOf(tb)]) {
      const forged = await rest(tb, "event_reminders", { method: "POST", body: JSON.stringify({ event_id: e.id, user_id: uid, offset_minutes: 10 }) });
      expect(forged.status).toBeGreaterThanOrEqual(400);
    }
    const rule = await rest(tb, "event_recurrence_rules", {
      method: "POST",
      body: JSON.stringify({ event_id: e.id, user_id: userIdOf(tb), frequency: "daily", starts_on: "2030-03-04" }),
    });
    expect(rule.status).toBeGreaterThanOrEqual(400);
    expect(await (await rest(tb, `calendar_events?id=eq.${e.id}`, { method: "PATCH", body: JSON.stringify({ title: "x" }) })).json()).toEqual([]);
    expect(await (await rest(tb, `calendar_events?id=eq.${e.id}`, { method: "DELETE" })).json()).toEqual([]);
    const still = (await (await rest(ta, `calendar_events?id=eq.${e.id}&select=title`)).json()) as { title: string }[];
    expect(still[0].title).toBe("Consulta");
  });
});
