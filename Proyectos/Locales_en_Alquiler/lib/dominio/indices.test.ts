import { describe, it, expect } from "vitest";
import { sinIndices, validarIndice } from "./indices";

describe("sinIndices", () => {
  it("arranca con los dos indices vacios", () => {
    const indices = sinIndices();
    expect(indices.ipc.size).toBe(0);
    expect(indices.icl.size).toBe(0);
  });
});

describe("validarIndice", () => {
  const valido = { tipo: "ipc", periodo: "2026-08", valor: 9876.54 };

  it("acepta un indice completo", () => {
    expect(validarIndice(valido)).toBeNull();
  });

  it("exige IPC o ICL", () => {
    expect(validarIndice({ ...valido, tipo: "uva" })).toBe("Elegí IPC o ICL.");
  });

  it("exige un mes valido", () => {
    expect(validarIndice({ ...valido, periodo: "2026-13" })).toBe("Elegí el mes.");
    expect(validarIndice({ ...valido, periodo: "" })).toBe("Elegí el mes.");
  });

  it("exige un valor mayor a cero", () => {
    expect(validarIndice({ ...valido, valor: 0 })).toMatch(/mayor a cero/);
    expect(validarIndice({ ...valido, valor: NaN })).toMatch(/mayor a cero/);
  });
});
