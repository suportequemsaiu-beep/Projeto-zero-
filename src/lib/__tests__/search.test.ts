import { describe, expect, it } from "vitest";
import { searchPattern } from "../data/search";

describe("searchPattern", () => {
  it("mantém letras acentuadas e números", () => {
    expect(searchPattern("Reunião 3")).toBe('"*Reunião 3*"');
  });
  it("neutraliza caracteres que alterariam o filtro", () => {
    expect(searchPattern('a,b),user_id.eq.x"')).toBe('"*a b user id.eq.x*"');
    expect(searchPattern("%_*")).toBeNull();
  });
});
