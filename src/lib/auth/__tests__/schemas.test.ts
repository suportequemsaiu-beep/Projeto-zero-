import { describe, expect, it } from "vitest";
import { z } from "zod";
import { signUpSchema, updatePasswordSchema } from "../schemas";
import { safeNextPath } from "@/lib/routes";

describe("validação de cadastro", () => {
  it("mostra todos os erros de uma vez (senha fraca + confirmação diferente)", () => {
    const r = signUpSchema.safeParse({ name: "Ana", email: "ana@x.com", password: "semnumero", confirm: "outra", terms: "on" });
    expect(r.success).toBe(false);
    const errs = z.flattenError(r.error!).fieldErrors;
    expect(errs.password?.[0]).toBe("Misture letras e números.");
    expect(errs.confirm?.[0]).toBe("As senhas não coincidem.");
  });
  it("normaliza e-mail e exige aceite", () => {
    const r = signUpSchema.safeParse({ name: " Ana ", email: " ANA@X.COM ", password: "abc12345", confirm: "abc12345" });
    expect(r.success).toBe(false);
    expect(z.flattenError(r.error!).fieldErrors.terms).toBeDefined();
    const ok = signUpSchema.parse({ name: " Ana ", email: " ANA@X.COM ", password: "abc12345", confirm: "abc12345", terms: "on" });
    expect(ok.email).toBe("ana@x.com");
    expect(ok.name).toBe("Ana");
  });
  it("nova senha precisa coincidir", () => {
    expect(updatePasswordSchema.safeParse({ password: "abc12345", confirm: "abc12345" }).success).toBe(true);
    expect(updatePasswordSchema.safeParse({ password: "abc12345", confirm: "abc12346" }).success).toBe(false);
  });
});

describe("safeNextPath (proteção contra open redirect)", () => {
  it.each([
    ["/tarefas", "/tarefas"],
    ["//malicioso.com", "/inicio"],
    ["/\\malicioso.com", "/inicio"],
    ["https://malicioso.com", "/inicio"],
    ["/x\r\nSet-Cookie: a=b", "/inicio"],
    [null, "/inicio"],
  ])("%s → %s", (input, out) => {
    expect(safeNextPath(input)).toBe(out);
  });
});
