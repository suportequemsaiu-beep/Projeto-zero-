import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, signIn } from "./helpers";

test.describe("anotações", () => {
  test("cria, edita, organiza em pasta/etiqueta, busca, fixa, arquiva, lixeira", async ({ page }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/anotacoes");
    await expect(page.getByText("Nenhuma anotação ainda")).toBeVisible();

    // Pasta.
    await page.getByRole("button", { name: "Pastas" }).click();
    await page.getByLabel("Nome da nova pasta").fill("Viagem");
    await page.getByRole("dialog").getByRole("button", { name: "Criar" }).click();
    await expect(page.getByText("Pasta criada.")).toBeVisible();
    await page.getByLabel("Nome da nova pasta").fill("Viagem");
    await page.getByRole("dialog").getByRole("button", { name: "Criar" }).click();
    await expect(page.getByText("Já existe uma pasta com esse nome.")).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Fechar" }).click();

    // Nova anotação: vazia não salva.
    await page.getByRole("link", { name: "Nova anotação" }).click();
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Escreva algo antes de salvar.")).toBeVisible();
    await page.getByLabel("Título").fill("Roteiro Lisboa");
    await page.getByLabel("Conteúdo").fill("Dia 1: Alfama\nDia 2: Belém — pastéis");
    await page.getByLabel("Pasta").selectOption({ label: "Viagem" });
    await page.getByLabel("Etiquetas").fill("Férias, #portugal");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Anotação criada.")).toBeVisible();
    await expect(page).toHaveURL(/\/anotacoes\/[0-9a-f-]{36}$/);

    // Editar e salvar com Ctrl+S.
    await page.getByLabel("Conteúdo").press("End");
    await page.getByLabel("Conteúdo").pressSequentially("\nDia 3: Sintra");
    await page.getByLabel("Conteúdo").press("Control+s");
    await expect(page.getByText("Anotação salva.")).toBeVisible();
    await page.getByRole("button", { name: "Fixar no topo" }).click();
    await expect(page.getByText("Fixada no topo.")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Conteúdo")).toHaveValue(/Dia 3: Sintra/);
    await expect(page.getByLabel("Etiquetas")).toHaveValue("férias, portugal");
    await expect(page.getByRole("button", { name: "Desafixar" })).toHaveAttribute("aria-pressed", "true");

    // Segunda anotação e busca/filtros.
    await page.goto("/anotacoes/nova");
    await page.getByLabel("Conteúdo").fill("Lista de mercado\nleite, pão");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page).toHaveURL(/\/anotacoes\/[0-9a-f-]{36}$/);
    await page.goto("/anotacoes");
    await expect(page.getByTestId("note-card")).toHaveCount(2);
    await expect(page.getByTestId("note-card").first()).toContainText("Roteiro Lisboa"); // fixada primeiro
    await page.getByLabel("Buscar anotações").fill("pastéis");
    await page.getByLabel("Buscar anotações").press("Enter");
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await page.goto("/anotacoes");
    await page.getByRole("button", { name: "#portugal" }).click();
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await page.goto("/anotacoes");
    await page.getByLabel("Filtrar por pasta").selectOption({ label: "Viagem" });
    await expect(page.getByTestId("note-card")).toHaveCount(1);

    // Lixeira e exclusão definitiva.
    await page.goto("/anotacoes");
    await page.getByTestId("note-card").filter({ hasText: "Lista de mercado" }).getByRole("link").click();
    await page.getByRole("button", { name: "Mover para a lixeira" }).click();
    await expect(page).toHaveURL(/\/anotacoes$/);
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await page.getByRole("button", { name: "Lixeira" }).click();
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Excluir definitivamente" }).click();
    await expect(page.getByText("Lixeira vazia")).toBeVisible();

    // Arquivar.
    await page.goto("/anotacoes");
    await page.getByTestId("note-card").getByRole("link").click();
    await page.getByRole("button", { name: "Arquivar" }).click();
    await expect(page).toHaveURL(/\/anotacoes$/);
    await expect(page.getByText("Nenhuma anotação ainda")).toBeVisible();
    await page.getByRole("button", { name: "Arquivadas" }).click();
    await expect(page.getByTestId("note-card")).toContainText("Roteiro Lisboa");
  });

  test("edição em dois aparelhos não sobrescreve em silêncio", async ({ page, browser }) => {
    const user = await createConfirmedUser();
    await signIn(page, user.email, user.password);
    await page.goto("/anotacoes/nova");
    await page.getByLabel("Conteúdo").fill("versão original");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page).toHaveURL(/\/anotacoes\/[0-9a-f-]{36}$/);
    const url = page.url();

    const ctx = await browser.newContext();
    const tablet = await ctx.newPage();
    await signIn(tablet, user.email, user.password);
    await tablet.goto(url);
    await tablet.getByLabel("Conteúdo").fill("editado no tablet");
    await tablet.getByRole("button", { name: "Salvar" }).click();
    await expect(tablet.getByText("Anotação salva.")).toBeVisible();

    await page.getByLabel("Conteúdo").fill("editado no celular (desatualizado)");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText(/alterada em outro aparelho/)).toBeVisible();
    await expect(page.getByLabel("Conteúdo")).toHaveValue("editado no celular (desatualizado)"); // não perde o texto
    await tablet.reload();
    await expect(tablet.getByLabel("Conteúdo")).toHaveValue("editado no tablet");
    await ctx.close();
  });

  test("isolamento de anotações e pastas", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const [f] = await (await rest(ta, "note_folders", { method: "POST", body: JSON.stringify({ name: "Privada" }) })).json();
    const [n] = await (await rest(ta, "notes", { method: "POST", body: JSON.stringify({ title: "Diário", content: "segredo", folder_id: f.id }) })).json();
    expect(await (await rest(tb, "notes?select=id")).json()).toEqual([]);
    expect(await (await rest(tb, "note_folders?select=id")).json()).toEqual([]);
    // B não pode colocar nota própria na pasta de A.
    const forged = await rest(tb, "notes", { method: "POST", body: JSON.stringify({ title: "x", folder_id: f.id }) });
    expect(forged.status).toBeGreaterThanOrEqual(400);
    expect(await (await rest(tb, `notes?id=eq.${n.id}`, { method: "PATCH", body: JSON.stringify({ content: "x" }) })).json()).toEqual([]);
  });
});
