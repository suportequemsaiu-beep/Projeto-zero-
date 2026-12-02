import { expect, test } from "@playwright/test";
import { createConfirmedUser, latestEmailLink, signIn, uniqueEmail } from "./helpers";

test.describe("autenticação", () => {
  test("rota protegida redireciona para entrar e volta depois do login", async ({ page }) => {
    const user = await createConfirmedUser();
    await page.goto("/aparencia");
    await expect(page).toHaveURL(/\/entrar\?next=%2Faparencia/);
    await page.getByLabel("E-mail").fill(user.email);
    await page.getByLabel("Senha", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/aparencia$/);
  });

  test("senha errada mostra mensagem sem detalhes internos", async ({ page }) => {
    const user = await createConfirmedUser();
    await page.goto("/entrar");
    await page.getByLabel("E-mail").fill(user.email);
    await page.getByLabel("Senha", { exact: true }).fill("errada123");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.locator(".alert-danger")).toContainText("E-mail ou senha incorretos");
  });

  test("validação de formulário de cadastro", async ({ page }) => {
    await page.goto("/cadastro");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByText("Informe como quer ser chamado(a).")).toBeVisible();
    await page.getByLabel("Como quer ser chamado(a)?").fill("Ana");
    await page.getByLabel("E-mail").fill("ana@teste.local");
    await page.getByLabel("Senha", { exact: true }).fill("semnumero");
    await page.getByLabel("Confirme a senha").fill("outra");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByText("Misture letras e números.")).toBeVisible();
    await expect(page.getByText("As senhas não coincidem.")).toBeVisible();
  });

  test("cadastro → confirmação por e-mail → sessão ativa", async ({ page }) => {
    const email = uniqueEmail("cadastro");
    await page.goto("/cadastro");
    await page.getByLabel("Como quer ser chamado(a)?").fill("Bia");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha", { exact: true }).fill("Senha1234");
    await page.getByLabel("Confirme a senha").fill("Senha1234");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByText("Enviamos um link de confirmação")).toBeVisible();

    // Antes de confirmar, o login é recusado.
    await page.goto("/entrar");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha", { exact: true }).fill("Senha1234");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.locator(".alert-danger")).toContainText("Confirme seu e-mail");

    await page.goto(await latestEmailLink(email));
    await expect(page).toHaveURL(/\/inicio/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/(Bom dia|Boa tarde|Boa noite), Bia/);
  });

  test("sessão persiste após recarregar e sair encerra o acesso", async ({ page }) => {
    const user = await createConfirmedUser({ name: "Caio" });
    await signIn(page, user.email, user.password);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/(Bom dia|Boa tarde|Boa noite), Caio/);
    await page.goto("/conta");
    await page.getByRole("button", { name: "Sair deste aparelho" }).click();
    await expect(page).toHaveURL(/\/entrar\?saiu=1/);
    await page.goto("/inicio");
    await expect(page).toHaveURL(/\/entrar/);
  });

  test("recuperação de senha por e-mail", async ({ page }) => {
    const user = await createConfirmedUser();
    await page.goto("/recuperar-senha");
    await page.getByLabel("E-mail").fill(user.email);
    await page.getByRole("button", { name: "Enviar link" }).click();
    await expect(page.getByText("Se houver uma conta com esse e-mail")).toBeVisible();
    await page.goto(await latestEmailLink(user.email));
    await expect(page).toHaveURL(/\/auth\/nova-senha/);
    await page.getByLabel("Nova senha", { exact: true }).fill("NovaSenha99");
    await page.getByLabel("Confirme a nova senha").fill("NovaSenha99");
    await page.getByRole("button", { name: "Salvar nova senha" }).click();
    await expect(page.getByText("Senha atualizada com sucesso.")).toBeVisible();
    await page.context().clearCookies();
    await signIn(page, user.email, "NovaSenha99");
  });

  test("não aceita redirecionamento externo após login", async ({ page }) => {
    const user = await createConfirmedUser();
    await page.goto("/entrar?next=//malicioso.example");
    await page.getByLabel("E-mail").fill(user.email);
    await page.getByLabel("Senha", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/localhost:3000\/inicio/);
  });
});
