import { describe, expect, it } from "vitest";
import { displayTitle, parseTags, preview } from "../logic";

describe("anotações", () => {
  it("normaliza etiquetas", () => {
    expect(parseTags("Casa, #ideias ,casa; Lista de compras")).toEqual(["casa", "ideias", "lista-de-compras"]);
    expect(parseTags(" , ,")).toEqual([]);
  });
  it("título e prévia", () => {
    expect(displayTitle({ title: "", content: "\n  Primeira linha\nresto" })).toBe("Primeira linha");
    expect(displayTitle({ title: "", content: "" })).toBe("Sem título");
    expect(preview({ title: "", content: "Linha 1\nLinha   2\nLinha 3" })).toBe("Linha 2 Linha 3");
    expect(preview({ title: "T", content: "a".repeat(200) }, 10)).toBe("aaaaaaaaa…");
  });
});
