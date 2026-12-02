import { expect, test, type Page } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, seed, signIn, todaySP, userIdOf } from "./helpers";

/**
 * Primeiro dia da semana (user_preferences.week_starts_on): padrão do banco =
 * segunda (1); o usuário pode trocar para domingo (0). Datas de referência:
 * 01/11/2026 e 29/11/2026 são domingos; 30/11/2026 é segunda.
 */

async function monthHeaders(page: Page) {
  return page.getByRole("columnheader").allTextContents();
}

async function setWeekStart(page: Page, label: string) {
  await page.goto("/conta");
  await page.getByLabel("A semana começa em").selectOption({ label });
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(page.getByText("Preferência de calendário salva.")).toBeVisible();
}

test.describe("início da semana", () => {
  test("segunda por padrão, domingo pela preferência; eventos, repetição e lembretes intactos", async ({ page }) => {
    const user = await createConfirmedUser();
    const token = await accessToken(user.email, user.password);
    const uid = userIdOf(token);
    // Evento no domingo 29/11, repetindo toda semana, com lembrete de 30 min.
    const ev = await seed.event(token, "Feira de domingo", "2026-11-29T12:00:00Z", "2026-11-29T13:00:00Z");
    const rule = await rest(token, "event_recurrence_rules", {
      method: "POST",
      body: JSON.stringify({ event_id: ev.id, user_id: uid, frequency: "weekly", interval_value: 1, starts_on: "2026-11-29" }),
    });
    expect(rule.status).toBe(201);
    const rem = await rest(token, "event_reminders", { method: "POST", body: JSON.stringify({ event_id: ev.id, user_id: uid, offset_minutes: 30 }) });
    expect(rem.status).toBe(201);
    await seed.habit(token, "Caminhar", todaySP(-21));

    await signIn(page, user.email, user.password);

    // ── Padrão: segunda-feira ──
    const [pref] = (await (await rest(token, "user_preferences?select=week_starts_on")).json()) as { week_starts_on: number }[];
    expect(pref.week_starts_on).toBe(1);
    await page.goto("/conta");
    await expect(page.getByLabel("A semana começa em")).toHaveValue("1");

    await page.goto("/agenda?visao=mes&data=2026-11-10");
    expect(await monthHeaders(page)).toEqual(["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]);
    await expect(page.getByRole("gridcell").first()).toHaveAttribute("aria-label", /^segunda-feira, 26 de outubro/);
    await expect(page.getByRole("gridcell").last()).toHaveAttribute("aria-label", /^domingo, 6 de dezembro/);
    await expect(page.getByRole("gridcell", { name: /^domingo, 29 de novembro, 1 item/ })).toBeVisible();

    // Semana pedida num domingo pertence à semana iniciada na segunda anterior.
    await page.goto("/agenda?visao=semana&data=2026-11-29");
    await expect(page.locator(".agenda-title")).toHaveText("Semana de 23 de novembro");
    const daysMon = page.locator(".agenda-day");
    await expect(daysMon).toHaveCount(7);
    await expect(daysMon.first()).toHaveAttribute("aria-label", "segunda-feira, 23 de novembro");
    await expect(daysMon.last()).toHaveAttribute("aria-label", "domingo, 29 de novembro");
    await expect(daysMon.last().getByTestId("agenda-event")).toContainText("Feira de domingo");
    await page.getByRole("link", { name: "Próximo" }).click();
    await expect(page.locator(".agenda-title")).toHaveText("Semana de 30 de novembro");
    await expect(page.locator(".agenda-day").last()).toHaveAttribute("aria-label", "domingo, 6 de dezembro");
    await expect(page.locator(".agenda-day").last().getByTestId("agenda-event")).toContainText("Feira de domingo"); // repetição
    await page.getByRole("link", { name: "Anterior" }).click();
    await expect(page.locator(".agenda-title")).toHaveText("Semana de 23 de novembro");

    // Hábitos: a semana exibida começa na segunda.
    await page.goto("/habitos");
    const habitDays = page.getByTestId("habit-card").filter({ hasText: "Caminhar" }).locator(".habit-day");
    await expect(habitDays).toHaveCount(7);
    await expect(habitDays.first()).toHaveAttribute("aria-label", /^Caminhar, seg /);
    await expect(habitDays.last()).toHaveAttribute("aria-label", /^Caminhar, dom /);

    // ── Troca para domingo ──
    await setWeekStart(page, "Domingo");
    await page.reload();
    await expect(page.getByLabel("A semana começa em")).toHaveValue("0");

    await page.goto("/agenda?visao=mes&data=2026-11-10");
    expect(await monthHeaders(page)).toEqual(["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]);
    await expect(page.getByRole("gridcell").first()).toHaveAttribute("aria-label", /^domingo, 1 de novembro/);
    await expect(page.getByRole("gridcell").last()).toHaveAttribute("aria-label", /^sábado, 5 de dezembro/);
    await expect(page.getByRole("gridcell", { name: /^domingo, 29 de novembro, 1 item/ })).toBeVisible();

    await page.goto("/agenda?visao=semana&data=2026-11-29");
    await expect(page.locator(".agenda-title")).toHaveText("Semana de 29 de novembro");
    const daysSun = page.locator(".agenda-day");
    await expect(daysSun.first()).toHaveAttribute("aria-label", "domingo, 29 de novembro");
    await expect(daysSun.last()).toHaveAttribute("aria-label", "sábado, 5 de dezembro");
    await expect(daysSun.first().getByTestId("agenda-event")).toContainText("Feira de domingo");
    await page.getByRole("link", { name: "Próximo" }).click();
    await expect(page.locator(".agenda-title")).toHaveText("Semana de 6 de dezembro");
    await expect(page.locator(".agenda-day").first().getByTestId("agenda-event")).toContainText("Feira de domingo");

    // Visão de dia não muda.
    await page.goto("/agenda?visao=dia&data=2026-12-13");
    await expect(page.getByTestId("agenda-event")).toContainText("Feira de domingo");

    await page.goto("/habitos");
    await expect(habitDays.first()).toHaveAttribute("aria-label", /^Caminhar, dom /);
    await expect(habitDays.last()).toHaveAttribute("aria-label", /^Caminhar, sáb /);

    // O evento, a regra e o lembrete continuam iguais no banco.
    const [stored] = (await (
      await rest(token, `calendar_events?id=eq.${ev.id}&select=starts_at,ends_at,event_recurrence_rules(frequency,starts_on),event_reminders(offset_minutes,is_active)`)
    ).json()) as {
      starts_at: string;
      ends_at: string;
      event_recurrence_rules: { frequency: string; starts_on: string };
      event_reminders: { offset_minutes: number; is_active: boolean }[];
    }[];
    expect(new Date(stored.starts_at).toISOString()).toBe("2026-11-29T12:00:00.000Z");
    expect(new Date(stored.ends_at).toISOString()).toBe("2026-11-29T13:00:00.000Z");
    expect(stored.event_recurrence_rules).toEqual({ frequency: "weekly", starts_on: "2026-11-29" });
    expect(stored.event_reminders).toEqual([{ offset_minutes: 30, is_active: true }]);
  });

  test("preferência é da conta: não afeta outra conta e não pode ser alterada por ela", async ({ page, browser }) => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    await signIn(page, a.email, a.password);
    await setWeekStart(page, "Domingo");

    const ctx = await browser.newContext();
    const pageB = await ctx.newPage();
    await signIn(pageB, b.email, b.password);
    await pageB.goto("/agenda?visao=mes&data=2026-11-10");
    expect((await pageB.getByRole("columnheader").allTextContents())[0]).toBe("seg");
    await ctx.close();

    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    expect(await (await rest(tb, `user_preferences?user_id=eq.${userIdOf(ta)}&select=week_starts_on`)).json()).toEqual([]);
    const patch = await rest(tb, `user_preferences?user_id=eq.${userIdOf(ta)}`, { method: "PATCH", body: JSON.stringify({ week_starts_on: 3 }) });
    expect(await patch.json()).toEqual([]);
    const [mine] = (await (await rest(ta, "user_preferences?select=week_starts_on")).json()) as { week_starts_on: number }[];
    expect(mine.week_starts_on).toBe(0);
    // O banco recusa valores fora de 0–6.
    const bad = await rest(ta, `user_preferences?user_id=eq.${userIdOf(ta)}`, { method: "PATCH", body: JSON.stringify({ week_starts_on: 7 }) });
    expect(bad.status).toBeGreaterThanOrEqual(400);
  });
});
