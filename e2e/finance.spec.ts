import { expect, test, type Page } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, signIn } from "./helpers";

const MONTH = "2030-03";

async function newTx(page: Page, fill: (dlg: ReturnType<Page["getByRole"]>) => Promise<void>) {
  await page.getByRole("button", { name: "Novo lançamento" }).click();
  const dlg = page.getByRole("dialog");
  await fill(dlg);
  await dlg.getByRole("button", { name: "Registrar" }).click();
  await expect(page.getByText("Lançamento registrado.").last()).toBeVisible();
  await expect(dlg).toBeHidden();
}

test.describe("finanças", () => {
  test("contas, cartão, lançamentos sem dupla contagem, orçamento e reserva", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);

    // Contas e cartão.
    await page.goto("/financas/contas");
    await page.getByRole("button", { name: "Nova conta" }).click();
    let dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome").fill("Banco");
    await dlg.getByLabel("Saldo inicial").fill("1.000,00");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Conta criada.")).toBeVisible();
    await page.getByRole("button", { name: "Nova conta" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome").fill("Carteira");
    await dlg.getByLabel("Tipo").selectOption("wallet");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByTestId("account-card")).toHaveCount(2);
    await page.getByRole("button", { name: "Novo cartão" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome do cartão").fill("Cartão Roxo");
    await dlg.getByLabel("Limite (opcional)").fill("2000");
    await dlg.getByLabel("Dia de fechamento").fill("40");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(dlg.getByText("Dia entre 1 e 31.")).toBeVisible();
    await dlg.getByLabel("Dia de fechamento").fill("5");
    await dlg.getByLabel("Dia de vencimento").fill("12");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Cartão criado.")).toBeVisible();

    // Lançamentos em março/2030.
    await page.goto(`/financas/lancamentos?mes=${MONTH}`);
    await expect(page.getByText("Nenhum lançamento neste mês")).toBeVisible();

    // Validação de valor.
    await page.getByRole("button", { name: "Novo lançamento" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Valor").fill("abc");
    await dlg.getByLabel("Descrição").fill("Teste");
    await dlg.getByRole("button", { name: "Registrar" }).click();
    await expect(dlg.getByText("Informe um valor válido, maior que zero.")).toBeVisible();
    await dlg.getByRole("button", { name: "Cancelar" }).click();

    await newTx(page, async (d) => {
      await d.getByRole("radio", { name: "Receita" }).check();
      await d.getByLabel("Valor").fill("5.000,00");
      await d.getByLabel("Data").fill("2030-03-05");
      await d.getByLabel("Descrição").fill("Salário");
      await d.getByLabel("Categoria").selectOption({ label: "Salário" });
    });
    await newTx(page, async (d) => {
      await d.getByLabel("Valor").fill("123,45");
      await d.getByLabel("Data").fill("2030-03-06");
      await d.getByLabel("Descrição").fill("Mercado");
      await d.getByLabel("Pago com").selectOption({ label: "Banco" });
      await d.getByLabel("Categoria").selectOption({ label: "Alimentação" });
    });
    await newTx(page, async (d) => {
      await d.getByLabel("Valor").fill("300");
      await d.getByLabel("Data").fill("2030-03-07");
      await d.getByLabel("Descrição").fill("Restaurante");
      await d.getByLabel("Pago com").selectOption({ label: "Cartão Roxo (cartão)" });
      await d.getByLabel("Categoria").selectOption({ label: "Alimentação" });
    });
    await newTx(page, async (d) => {
      await d.getByRole("radio", { name: "Pagamento de fatura" }).check();
      await d.getByLabel("Valor").fill("300,00");
      await d.getByLabel("Data").fill("2030-03-12");
      await d.getByLabel("Descrição").fill("Fatura março");
    });
    await newTx(page, async (d) => {
      await d.getByRole("radio", { name: "Transferência" }).check();
      await d.getByLabel("Valor").fill("200");
      await d.getByLabel("Data").fill("2030-03-13");
      await d.getByLabel("Descrição").fill("Saque");
      await d.getByLabel("Para a conta").selectOption({ label: "Carteira" });
    });
    await newTx(page, async (d) => {
      await d.getByLabel("Valor").fill("80,10");
      await d.getByLabel("Data").fill("2030-03-20");
      await d.getByLabel("Descrição").fill("Conta de luz");
      await d.getByLabel("Pago com").selectOption({ label: "Banco" });
      await d.getByLabel("Categoria").selectOption({ label: "Contas e serviços" });
      await d.getByLabel("Ainda não paguei (a pagar)").check();
    });

    await expect(page.getByTestId("tx-item")).toHaveCount(6);
    // Despesas = 123,45 + 300 + 80,10 (fatura e transferência fora).
    await expect(page.getByTestId("tx-totals")).toContainText("receitas R$ 5.000,00 · despesas R$ 503,55");
    await expect(page.getByTestId("tx-item").filter({ hasText: "Conta de luz" })).toContainText("a pagar");

    // Filtros.
    await page.getByLabel("Filtrar por tipo").selectOption("expense");
    await expect(page.getByTestId("tx-item")).toHaveCount(3);
    await page.getByLabel("Filtrar por conta ou cartão").selectOption({ label: "Cartão Roxo (cartão)" });
    await expect(page.getByTestId("tx-item")).toHaveCount(1);
    await page.goto(`/financas/lancamentos?mes=${MONTH}&q=fatura`);
    await expect(page.getByTestId("tx-item")).toHaveCount(1);

    // Resumo do mês.
    await page.goto(`/financas?mes=${MONTH}`);
    await expect(page.getByTestId("sum-income")).toHaveText("R$ 5.000,00");
    await expect(page.getByTestId("sum-expense")).toHaveText("R$ 503,55");
    await expect(page.getByTestId("sum-result")).toHaveText("R$ 4.496,45");
    // Saldo (pendente não entra): 1000 + 5000 − 123,45 − 300 (fatura) = 5.576,55 (transferência é neutra no total).
    await expect(page.getByTestId("sum-balance")).toHaveText("R$ 5.576,55");

    await page.goto("/financas/contas");
    const banco = page.getByTestId("account-card").filter({ hasText: "Banco" });
    await expect(banco.getByTestId("account-balance")).toHaveText("R$ 5.376,55");
    await expect(banco).toContainText("previsto R$ 5.296,45");
    await expect(page.getByTestId("account-card").filter({ hasText: "Carteira" }).getByTestId("account-balance")).toHaveText("R$ 200,00");
    await expect(page.getByTestId("card-outstanding")).toHaveText("R$ 0,00");

    // Excluir conta com lançamentos é bloqueado.
    page.once("dialog", (d) => d.accept());
    await banco.getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByText(/Arquive em vez de excluir/)).toBeVisible();

    // Editar lançamento: marcar a conta de luz como paga.
    await page.goto(`/financas/lancamentos?mes=${MONTH}`);
    await page.getByTestId("tx-item").filter({ hasText: "Conta de luz" }).getByRole("button").click();
    dlg = page.getByRole("dialog");
    await expect(dlg.getByLabel("Valor")).toHaveValue("80,10");
    await dlg.getByLabel("Ainda não paguei (a pagar)").uncheck();
    await dlg.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(page.getByText("Lançamento atualizado.")).toBeVisible();
    await expect(page.getByTestId("tx-item").filter({ hasText: "Conta de luz" })).not.toContainText("a pagar");

    // Orçamento.
    await page.goto(`/financas/orcamentos?mes=${MONTH}`);
    await page.getByRole("button", { name: "Novo orçamento" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Categoria").selectOption({ label: "Alimentação" });
    await dlg.getByLabel("Limite no mês").fill("400");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Orçamento salvo.")).toBeVisible();
    const budget = page.getByTestId("budget-item");
    await expect(budget).toContainText("R$ 423,45 / R$ 400,00");
    await expect(budget).toContainText("Passou R$ 23,45");

    // Reserva.
    await page.goto("/financas/reservas");
    await page.getByRole("button", { name: "Nova reserva" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome").fill("Emergência");
    await dlg.getByLabel("Quanto quer juntar").fill("10.000");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await page.getByTestId("savings-card").getByRole("button").click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Valor").fill("1.500,50");
    await dlg.getByRole("button", { name: "Registrar movimento" }).click();
    await expect(page.getByText("Valor guardado.")).toBeVisible();
    await dlg.getByRole("radio", { name: "Retirar" }).check();
    await dlg.getByLabel("Valor").fill("0,50");
    await dlg.getByRole("button", { name: "Registrar movimento" }).click();
    await expect(page.getByText("Retirada registrada.")).toBeVisible();
    await dlg.getByRole("button", { name: "Fechar" }).click();
    await expect(page.getByTestId("savings-saved")).toHaveText("R$ 1.500,00");
  });

  test("categorias e edição/arquivo de conta pela interface", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/financas/categorias");
    const despesas = page.getByRole("region", { name: "Categorias de despesa" });
    await despesas.getByRole("button", { name: "Nova" }).click();
    let dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome").fill("Pets");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Categoria criada.")).toBeVisible();
    await despesas.getByRole("button", { name: "Nova" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome").fill("Pets");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Já existe uma categoria com esse nome.")).toBeVisible();
    await dlg.getByRole("button", { name: "Cancelar" }).click();
    const pets = page.getByTestId("fin-category").filter({ hasText: "Pets" });
    await pets.getByRole("button", { name: "Arquivar" }).click();
    await expect(pets).toContainText("(arquivada)");
    page.once("dialog", (d) => d.accept());
    await pets.getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByTestId("fin-category").filter({ hasText: "Pets" })).toHaveCount(0);

    await page.goto("/financas/contas");
    await page.getByRole("button", { name: "Nova conta" }).click();
    dlg = page.getByRole("dialog");
    await dlg.getByLabel("Nome").fill("Poupança");
    await dlg.getByLabel("Saldo inicial").fill("-50,25");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    const card = page.getByTestId("account-card").filter({ hasText: "Poupança" });
    await expect(card.getByTestId("account-balance")).toHaveText("-R$ 50,25");
    await card.getByRole("button", { name: "Editar" }).click();
    dlg = page.getByRole("dialog");
    await expect(dlg.getByLabel("Saldo inicial")).toHaveValue("-50,25");
    await dlg.getByLabel("Nome").fill("Poupança Casa");
    await dlg.getByLabel("Saldo inicial").fill("80");
    await dlg.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Conta atualizada.")).toBeVisible();
    const renamed = page.getByTestId("account-card").filter({ hasText: "Poupança Casa" });
    await expect(renamed.getByTestId("account-balance")).toHaveText("R$ 80,00");
    await renamed.getByRole("button", { name: "Arquivar" }).click();
    await expect(page.getByTestId("account-card")).toHaveCount(0);
    await page.getByLabel("Mostrar arquivados").check();
    await expect(page.getByTestId("account-card")).toContainText("arquivada");
  });

  test("isolamento financeiro entre contas de usuário", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const [acc] = await (await rest(ta, "financial_accounts", { method: "POST", body: JSON.stringify({ name: "Conta A", opening_balance: "100.00" }) })).json();
    await rest(ta, "financial_transactions", {
      method: "POST",
      body: JSON.stringify({ kind: "income", amount: "50.00", description: "x", occurred_on: "2030-03-01", account_id: acc.id }),
    });
    for (const t of ["financial_accounts", "financial_transactions", "financial_categories", "budgets", "credit_cards"])
      expect(await (await rest(tb, `${t}?select=id`)).json(), t).toEqual(t === "financial_categories" ? expect.any(Array) : []);
    // Categorias de B são só de B (provisionadas no cadastro).
    const catsB = (await (await rest(tb, "financial_categories?select=user_id")).json()) as { user_id: string }[];
    expect(catsB.every((c) => c.user_id === b.id)).toBe(true);
    // B não consegue lançar na conta de A.
    const forged = await rest(tb, "financial_transactions", {
      method: "POST",
      body: JSON.stringify({ kind: "income", amount: "1.00", description: "invasão", occurred_on: "2030-03-01", account_id: acc.id }),
    });
    expect(forged.status).toBeGreaterThanOrEqual(400);
    expect(await (await rest(tb, `financial_accounts?id=eq.${acc.id}`, { method: "PATCH", body: JSON.stringify({ opening_balance: "0" }) })).json()).toEqual([]);
  });
});
