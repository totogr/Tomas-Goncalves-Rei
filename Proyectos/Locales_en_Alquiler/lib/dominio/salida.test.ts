import { describe, expect, it } from "vitest";
import { fueRenovado, liquidacionDeSalida, motivoParaNoLiquidar } from "./salida";
import type { Contrato } from "./tipos";

function contrato(datos: Partial<Contrato> = {}): Contrato {
  return {
    id: "c1", localId: "l1", locatarioId: "t1", fechaInicio: "2024-09-01", fechaFin: "2026-08-31",
    alquilerBase: 100000, actualizacionPeriodicidadMeses: 0, actualizacionPorcentaje: 0,
    actualizacionMesAncla: 1, tieneComponenteVariable: false, porcentajeFacturacion: 0,
    diaVencimiento: 10, fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "ninguna",
    moraTasa: 0, depositoMonto: 300000, depositoRecibidoEl: "2024-09-01", ...datos,
  };
}

const pintura = [{ concepto: "Pintura", monto: 50000 }];

describe("liquidacionDeSalida", () => {
  it("el ejemplo de la tarjeta: 300.000 con 50.000 de pintura devuelve 250.000", () => {
    const c = liquidacionDeSalida({ deposito: 300000, deudas: [], descuentos: pintura });
    expect(c).toEqual({
      deposito: 300000, cubre: [], deudaCubierta: 0, deudaQueQueda: 0, totalDescuentos: 50000,
      retenido: 50000, descuentosSinCubrir: 0, aDevolver: 250000,
    });
  });

  it("primero cubre la deuda, de la mas vieja a la mas nueva (S5)", () => {
    const c = liquidacionDeSalida({
      deposito: 300000,
      deudas: [
        { liquidacionId: "ago", periodo: "2026-08", saldo: 70000 },
        { liquidacionId: "jul", periodo: "2026-07", saldo: 50000 },
      ],
      descuentos: pintura,
    });
    expect(c.cubre).toEqual([
      { liquidacionId: "jul", monto: 50000 },
      { liquidacionId: "ago", monto: 70000 },
    ]);
    expect(c.deudaCubierta).toBe(120000);
    expect(c.retenido).toBe(50000);
    expect(c.aDevolver).toBe(130000);
  });

  it("si la deuda supera el deposito, cubre lo que puede y no retiene nada", () => {
    const c = liquidacionDeSalida({
      deposito: 100000,
      deudas: [{ liquidacionId: "ago", periodo: "2026-08", saldo: 150000 }],
      descuentos: pintura,
    });
    expect(c.cubre).toEqual([{ liquidacionId: "ago", monto: 100000 }]);
    expect(c.deudaQueQueda).toBe(50000);
    expect(c.retenido).toBe(0);
    expect(c.descuentosSinCubrir).toBe(50000);
    expect(c.aDevolver).toBe(0);
  });

  it("si los daños superan lo que queda, avisa lo que falta (S7)", () => {
    const c = liquidacionDeSalida({
      deposito: 300000,
      deudas: [{ liquidacionId: "ago", periodo: "2026-08", saldo: 280000 }],
      descuentos: pintura,
    });
    expect(c.retenido).toBe(20000);
    expect(c.descuentosSinCubrir).toBe(30000);
    expect(c.aDevolver).toBe(0);
  });
});

describe("motivoParaNoLiquidar", () => {
  const base = { contratos: [] as Contrato[], hoy: "2026-10-13", ultimoMesCerrado: true, yaTieneSalida: false };
  it("se puede con el contrato terminado, el ultimo mes cerrado y sin salida", () => {
    expect(motivoParaNoLiquidar({ ...base, contrato: contrato() })).toBeNull();
  });
  it("los motivos, en orden", () => {
    expect(motivoParaNoLiquidar({ ...base, contrato: contrato(), yaTieneSalida: true })).toBe(
      "La salida ya está liquidada.",
    );
    expect(motivoParaNoLiquidar({ ...base, contrato: contrato({ depositoMonto: 0 }) })).toBe(
      "Este contrato no tiene depósito.",
    );
    expect(motivoParaNoLiquidar({ ...base, contrato: contrato({ fechaFin: "2026-12-31" }) })).toBe(
      "Se habilita cuando termine el contrato, el 31-12-2026.",
    );
    expect(motivoParaNoLiquidar({ ...base, contrato: contrato(), ultimoMesCerrado: false })).toBe(
      "Cerrá agosto 2026 antes de liquidar la salida: es el último mes del contrato.",
    );
  });
  it("si se renovo, el deposito paso al contrato nuevo", () => {
    const nuevo = contrato({ id: "c2", fechaInicio: "2026-09-01", fechaFin: "2028-08-31" });
    expect(motivoParaNoLiquidar({ ...base, contrato: contrato(), contratos: [contrato(), nuevo] })).toBe(
      "El depósito pasó a la renovación del 01-09-2026: se liquida cuando termine esa.",
    );
  });
});

describe("fueRenovado", () => {
  it("mismo inquilino y propiedad, desde el dia siguiente", () => {
    const viejo = contrato();
    expect(fueRenovado(viejo, [viejo, contrato({ id: "c2", fechaInicio: "2026-09-01" })])).toBe(true);
    expect(fueRenovado(viejo, [viejo, contrato({ id: "c2", fechaInicio: "2026-09-01", locatarioId: "t2" })])).toBe(false);
    expect(fueRenovado(viejo, [viejo])).toBe(false);
  });
});
