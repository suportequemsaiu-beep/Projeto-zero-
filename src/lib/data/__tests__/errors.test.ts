import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ requireUser: vi.fn(), getSessionUser: vi.fn() }));

const { toDataError, logDetail } = await import("../server");

describe("tradução de erros do banco", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  afterEach(() => log.mockClear());

  it("regra de gatilho (P0001) não manda tentar de novo e mostra a referência", () => {
    const e = toDataError({ code: "P0001", message: "goal milestone requires goal_type milestones" }, "adicionar etapa");
    expect(e.userMessage).toMatch(/regra de consistência/);
    expect(e.userMessage).toContain("(ref. P0001)");
    expect(e.userMessage).not.toMatch(/goal_type|milestone/);
    // O texto da regra vai só para o log do servidor.
    expect(String(log.mock.calls[0][0])).toContain("[regra: goal milestone requires goal_type milestones]");
  });

  it("violação de CHECK: mensagem genérica; nome da restrição só no log", () => {
    const e = toDataError({ code: "23514", message: 'new row for relation "tasks" violates check constraint "tasks_title_check"' }, "criar tarefa");
    expect(e.userMessage).toBe("Algum valor não é válido. Revise os campos. (ref. 23514)");
    expect(String(log.mock.calls[0][0])).toContain("[restrição tasks_title_check]");
  });

  it("conflito, permissão, duplicado e desconhecido", () => {
    expect(toDataError({ code: "40001" }, "x").userMessage).toMatch(/outro aparelho/);
    expect(toDataError({ code: "42501" }, "x").userMessage).toBe("Você não tem permissão para essa ação.");
    expect(toDataError({ code: "23505" }, "x").userMessage).toBe("Já existe um registro com esses dados.");
    expect(toDataError({ code: "23502" }, "x").userMessage).toContain("ref. 23502");
    expect(toDataError({ code: "XX000" }, "x").userMessage).toBe("Não foi possível salvar agora. Tente novamente. (ref. XX000)");
    expect(toDataError(null, "x").userMessage).toBe("Não foi possível salvar agora. Tente novamente.");
  });

  it("o log não inclui mensagens livres de outros erros (podem conter dados)", () => {
    expect(logDetail("23505", 'duplicate key value violates unique constraint "note_tags_user_name_unique" Key (name)=(segredo)')).toBe(
      " [restrição note_tags_user_name_unique]",
    );
    expect(logDetail("22P02", 'invalid input syntax for type uuid: "dado-do-usuario"')).toBe("");
    expect(logDetail("P0001", "x".repeat(500)).length).toBeLessThan(220);
  });
});
