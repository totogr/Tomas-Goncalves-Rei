import { describe, it, expect } from "vitest";
import { pesos, medioDePago, numeroRecibo, MEDIOS_DE_PAGO } from "./formato";

describe("pesos", () => {
  it("un descuento de cero no lleva signo menos", () => {
    // La rendicion muestra -comision: con comision 0 queda -0.
    expect(pesos(-0)).toBe(pesos(0));
  });

  it("un monto negativo si lo lleva", () => {
    expect(pesos(-1500)).toContain("-");
  });
});

describe("medioDePago", () => {
  it("el deposito es bancario, para no confundirlo con el de garantia", () => {
    expect(medioDePago("deposito")).toBe("Depósito bancario");
  });

  it("el deposito en garantia se muestra, pero no se elige al cobrar", () => {
    expect(medioDePago("deposito_garantia")).toBe("Depósito en garantía");
    expect(Object.keys(MEDIOS_DE_PAGO)).not.toContain("deposito_garantia");
  });

  it("una clave desconocida se muestra tal cual", () => {
    expect(medioDePago("bitcoin")).toBe("bitcoin");
  });

  it("los medios son cuatro y se guardan por su clave", () => {
    expect(Object.keys(MEDIOS_DE_PAGO)).toEqual(["transferencia", "efectivo", "cheque", "deposito"]);
  });
});

describe("numeroRecibo", () => {
  it("lleva cuatro digitos como minimo", () => {
    expect(numeroRecibo(7)).toBe("N° 0007");
    expect(numeroRecibo(12345)).toBe("N° 12345");
  });
});
