import { expect, test } from "@playwright/test";
import { accessToken, createConfirmedUser, rest, seed, signIn, userIdOf } from "./helpers";

test.describe("anotações", () => {
  test("cria, edita, organiza em pasta/etiqueta, busca, favorita, lixeira", async ({ page }) => {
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
    await page.getByRole("button", { name: "Favoritar" }).click();
    await expect(page.getByText("Adicionada às favoritas.")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Conteúdo")).toHaveValue(/Dia 3: Sintra/);
    await expect(page.getByLabel("Etiquetas")).toHaveValue("férias, portugal");
    await expect(page.getByRole("button", { name: "Remover das favoritas" })).toHaveAttribute("aria-pressed", "true");

    // Segunda anotação e busca/filtros.
    await page.goto("/anotacoes/nova");
    await page.getByLabel("Conteúdo").fill("Lista de mercado\nleite, pão");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page).toHaveURL(/\/anotacoes\/[0-9a-f-]{36}$/);
    await page.goto("/anotacoes");
    await expect(page.getByTestId("note-card")).toHaveCount(2);
    await page.getByRole("button", { name: "Favoritas" }).click();
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await expect(page.getByTestId("note-card")).toContainText("Roteiro Lisboa");
    await page.goto("/anotacoes");
    await page.getByLabel("Buscar anotações").fill("pastéis");
    await page.getByLabel("Buscar anotações").press("Enter");
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await page.goto("/anotacoes");
    await page.getByRole("button", { name: "#portugal" }).click();
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await page.goto("/anotacoes");
    await page.getByLabel("Filtrar por pasta").selectOption({ label: "Viagem" });
    await expect(page.getByTestId("note-card")).toHaveCount(1);

    // Lixeira: mover, restaurar, mover de novo e excluir definitivamente.
    await page.goto("/anotacoes");
    await page.getByTestId("note-card").filter({ hasText: "Lista de mercado" }).getByRole("link").click();
    await page.getByRole("button", { name: "Mover para a lixeira" }).click();
    await expect(page).toHaveURL(/\/anotacoes$/);
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await page.getByRole("button", { name: "Lixeira" }).click();
    await expect(page.getByTestId("note-card")).toHaveCount(1);
    await page.getByRole("button", { name: "Restaurar" }).click();
    await expect(page.getByText("Lixeira vazia")).toBeVisible();
    await page.goto("/anotacoes");
    await expect(page.getByTestId("note-card")).toHaveCount(2);
    await page.getByTestId("note-card").filter({ hasText: "Lista de mercado" }).getByRole("link").click();
    await page.getByRole("button", { name: "Mover para a lixeira" }).click();
    await expect(page).toHaveURL(/\/anotacoes$/);
    // Na lixeira a nota abre só para leitura, com o prazo de recuperação.
    await page.goto("/anotacoes?visao=lixeira");
    await page.getByTestId("note-card").getByRole("link").click();
    await expect(page.getByText(/Esta anotação está na lixeira\. Restaure para editar \(possível até/)).toBeVisible();
    await page.goto("/anotacoes?visao=lixeira");
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Excluir definitivamente" }).click();
    await expect(page.getByText("Lixeira vazia")).toBeVisible();
    await page.goto("/anotacoes");
    await expect(page.getByTestId("note-card")).toHaveCount(1);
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

  test("isolamento de anotações, pastas, etiquetas e RPCs com versão", async () => {
    const a = await createConfirmedUser();
    const b = await createConfirmedUser();
    const ta = await accessToken(a.email, a.password);
    const tb = await accessToken(b.email, b.password);
    const [f] = await (await rest(ta, "note_folders", { method: "POST", body: JSON.stringify({ user_id: userIdOf(ta), name: "Privada" }) })).json();
    const n = await seed.note(ta, "Diário", "segredo");
    await rest(ta, `notes?id=eq.${n.id}`, { method: "PATCH", body: JSON.stringify({ folder_id: f.id }) });
    const [tag] = await (await rest(ta, "note_tags", { method: "POST", body: JSON.stringify({ user_id: userIdOf(ta), name: "pessoal" }) })).json();
    expect(tag.id).toBeTruthy();
    expect(await (await rest(tb, "notes?select=id")).json()).toEqual([]);
    expect(await (await rest(tb, "note_folders?select=id")).json()).toEqual([]);
    expect(await (await rest(tb, "note_tags?select=id")).json()).toEqual([]);
    // B não pode colocar nota própria na pasta de A (FK composta) nem ligar a etiqueta de A.
    const doc = { type: "doc", content: [] };
    const forged = await rest(tb, "notes", { method: "POST", body: JSON.stringify({ user_id: userIdOf(tb), content_text: "", content_doc: doc, folder_id: f.id }) });
    expect(forged.status).toBeGreaterThanOrEqual(400);
    const own = await seed.note(tb, "de B", "b");
    const link = await rest(tb, "note_tag_links", { method: "POST", body: JSON.stringify({ user_id: userIdOf(tb), note_id: own.id, tag_id: tag.id }) });
    expect(link.status).toBeGreaterThanOrEqual(400);
    expect(await (await rest(tb, `notes?id=eq.${n.id}`, { method: "PATCH", body: JSON.stringify({ content_text: "x" }) })).json()).toEqual([]);
    // As RPCs com versão verificam o dono: B não consegue editar, mover para a lixeira nem excluir a nota de A.
    const rpc = (fn: string, args: Record<string, unknown>) => rest(tb, `rpc/${fn}`, { method: "POST", body: JSON.stringify(args) });
    const upd = await rpc("update_note_with_version", {
      p_note_id: n.id,
      p_expected_version: 1,
      p_title: "invadida",
      p_content_doc: doc,
      p_content_text: "",
      p_folder_id: null,
      p_is_favorite: false,
    });
    expect(upd.status).toBeGreaterThanOrEqual(400);
    const del = await rpc("set_note_deleted_with_version", {
      p_note_id: n.id,
      p_expected_version: 1,
      p_deleted: true,
      p_trash_expires_at: new Date(Date.now() + 86_400_000).toISOString(),
    });
    expect(del.status).toBeGreaterThanOrEqual(400);
    const purge = await rpc("purge_note_with_version", { p_note_id: n.id, p_expected_version: 1 });
    expect(purge.status).toBeGreaterThanOrEqual(400);
    const still = (await (await rest(ta, `notes?id=eq.${n.id}&select=title,deleted_at`)).json()) as { title: string; deleted_at: string | null }[];
    expect(still).toEqual([{ title: "Diário", deleted_at: null }]);
  });
});
