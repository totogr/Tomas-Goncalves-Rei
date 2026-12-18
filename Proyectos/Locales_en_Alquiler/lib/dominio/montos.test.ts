import { describe, it, expect } from "vitest";
import { formatearMonto, mostrarMonto, posicionDelCursor, significativos } from "./montos";

describe("formatearMonto", () => {
  it("pone los puntos de miles", () => {
    expect(formatearMonto("500000")).toEqual({ mostrado: "500.000", valor: "500000" });
    expect(formatearMonto("1234567")).toEqual({ mostrado: "1.234.567", valor: "1234567" });
  });

  it("la coma es el decimal y al servidor va con punto", () => {
    expect(formatearMonto("1500,5")).toEqual({ mostrado: "1.500,5", valor: "1500.5" });
  });

  it("corta en dos decimales", () => {
    expect(formatearMonto("1500,567")).toEqual({ mostrado: "1.500,56", valor: "1500.56" });
  });

  it("ignora los puntos que se tipean o se pegan", () => {
    expect(formatearMonto("1.234,56")).toEqual({ mostrado: "1.234,56", valor: "1234.56" });
  });

  it("deja la coma recien tipeada", () => {
    expect(formatearMonto("1500,")).toEqual({ mostrado: "1.500,", valor: "1500" });
  });

  it("una coma sin enteros es cero coma", () => {
    expect(formatearMonto(",5")).toEqual({ mostrado: "0,5", valor: "0.5" });
  });

  it("saca los ceros de adelante pero deja el cero solo", () => {
    expect(formatearMonto("007")).toEqual({ mostrado: "7", valor: "7" });
    expect(formatearMonto("0")).toEqual({ mostrado: "0", valor: "0" });
  });

  it("vacio o sin numeros queda vacio", () => {
    expect(formatearMonto("")).toEqual({ mostrado: "", valor: "" });
    expect(formatearMonto("abc")).toEqual({ mostrado: "", valor: "" });
  });
});

describe("mostrarMonto", () => {
  it("muestra el valor que viene del servidor", () => {
    expect(mostrarMonto("250000.5")).toBe("250.000,5");
    expect(mostrarMonto("250000")).toBe("250.000");
    expect(mostrarMonto("")).toBe("");
  });
});

describe("significativos", () => {
  it("cuenta digitos y coma, no los puntos", () => {
    expect(significativos("1.500,5")).toBe(6);
    expect(significativos("")).toBe(0);
  });
});

describe("posicionDelCursor", () => {
  it("escribiendo al final, queda al final", () => {
    expect(posicionDelCursor("1.500", 4)).toBe(5);
  });

  it("escribiendo en el medio, salta el punto que aparecio", () => {
    // Habia "1500" con el cursor despues de "15"; se escribe un 0: "15|000".
    expect(posicionDelCursor("15.000", 3)).toBe(4);
  });

  it("borrando en el medio, se queda donde estaba", () => {
    // Habia "1.500" con el cursor despues de "1.5"; se borra el 5: "1|00".
    expect(posicionDelCursor("100", 1)).toBe(1);
  });

  it("al principio es cero", () => {
    expect(posicionDelCursor("1.500", 0)).toBe(0);
  });
});
