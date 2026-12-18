import { describe, it, expect } from "vitest";
import { saldoImpago, calcularMora, renglonesDeMora, type LiquidacionAnterior } from "./mora";
import type { Contrato } from "./tipos";

describe("saldoImpago", () => {
  it("es el total cuando no hubo ningun pago", () => {
    expect(saldoImpago(100000, [])).toBe(100000);
  });

  it("es 0 cuando se pago todo", () => {
    expect(saldoImpago(100000, [100000])).toBe(0);
  });

  it("descuenta pagos parciales", () => {
    expect(saldoImpago(100000, [30000, 20000])).toBe(50000);
  });

  it("no da negativo si se pago de mas", () => {
    expect(saldoImpago(100000, [120000])).toBe(0);
  });
});

describe("calcularMora", () => {
  it("aplica la tasa sobre el saldo", () => {
    expect(calcularMora(100000, 0.05)).toBe(5000);
  });

  it("no cobra mora si no hay saldo", () => {
    expect(calcularMora(0, 0.05)).toBe(0);
  });

  it("no cobra mora si la tasa es 0", () => {
    expect(calcularMora(100000, 0)).toBe(0);
  });

  it("redondea a dos decimales", () => {
    expect(calcularMora(33333, 0.05)).toBe(1666.65);
  });
});

const contrato: Contrato = {
  id: "c1", localId: "l1", locatarioId: "t1",
  fechaInicio: "2026-01-01", fechaFin: "2027-12-31",
  alquilerBase: 100000, actualizacionPeriodicidadMeses: 0,
  actualizacionPorcentaje: 0, actualizacionMesAncla: 1,
  tieneComponenteVariable: false, porcentajeFacturacion: 0,
  diaVencimiento: 10, fechaFinPactada: null,
  actualizacionTipo: "fijo", moraTipo: "diaria", moraTasa: 0.005,
};

function liquidacion(datos: Partial<LiquidacionAnterior>): LiquidacionAnterior {
  return { periodo: "2026-09", fechaVencimiento: "2026-09-10", total: 400000, pagos: [], ...datos };
}

describe("renglonesDeMora · sin mora", () => {
  it("no genera renglon aunque haya deuda", () => {
    const sinMora = { ...contrato, moraTipo: "ninguna" as const, moraTasa: 0 };
    expect(renglonesDeMora(sinMora, [liquidacion({})], "2026-10")).toEqual([]);
  });
});

describe("renglonesDeMora · mensual", () => {
  const mensual = { ...contrato, moraTipo: "mensual" as const, moraTasa: 0.05 };

  it("cobra la tasa sobre todo lo que quedo impago", () => {
    const deuda = [
      liquidacion({ periodo: "2026-08", total: 300000, pagos: [{ fecha: "2026-08-10", monto: 250000 }] }),
      liquidacion({ total: 400000 }),
    ];
    expect(renglonesDeMora(mensual, deuda, "2026-10")).toEqual([
      { tipo: "mora", descripcion: "Mora sobre saldo impago de 450.000,00", monto: 22500 },
    ]);
  });

  it("sin saldo no hay renglon, aunque haya pagado tarde", () => {
    const deuda = [liquidacion({ pagos: [{ fecha: "2026-09-25", monto: 400000 }] })];
    expect(renglonesDeMora(mensual, deuda, "2026-10")).toEqual([]);
  });
});

describe("renglonesDeMora · diaria", () => {
  it("un pago 6 dias tarde paga 6 dias de punitorio", () => {
    const deuda = [
      liquidacion({
        periodo: "2026-08",
        fechaVencimiento: "2026-08-05",
        total: 380000,
        pagos: [{ fecha: "2026-08-11", monto: 380000 }],
      }),
    ];
    expect(renglonesDeMora(contrato, deuda, "2026-09")).toEqual([
      { tipo: "mora", descripcion: "Punitorio 08-2026: 6 días de atraso (0,50% diario)", monto: 11400 },
    ]);
  });

  it("lo impago corre hasta fin de mes, y el mes siguiente sigue sin repetir dias", () => {
    const deuda = [liquidacion({})];
    // Septiembre: del 11 al 30 son 20 dias.
    expect(renglonesDeMora(contrato, deuda, "2026-10")[0]).toMatchObject({
      descripcion: "Punitorio 09-2026: 20 días de atraso (0,50% diario)",
      monto: 40000,
    });
    // Octubre entero: 31 dias.
    expect(renglonesDeMora(contrato, deuda, "2026-11")[0]).toMatchObject({
      descripcion: "Punitorio 09-2026: 31 días de atraso (0,50% diario)",
      monto: 62000,
    });
  });

  it("con un pago parcial, cada tramo paga sobre lo que seguia impago", () => {
    const deuda = [liquidacion({ pagos: [{ fecha: "2026-09-15", monto: 100000 }] })];
    // 11 al 15 sobre 400.000; 16 al 30 sobre 300.000.
    const [renglon] = renglonesDeMora(contrato, deuda, "2026-10");
    expect(renglon.descripcion).toBe("Punitorio 09-2026: 20 días de atraso (0,50% diario)");
    expect(renglon.monto).toBe(32500);
  });

  it("pagado en fecha no genera renglon", () => {
    const deuda = [liquidacion({ pagos: [{ fecha: "2026-09-10", monto: 400000 }] })];
    expect(renglonesDeMora(contrato, deuda, "2026-10")).toEqual([]);
  });

  it("un renglon por cada liquidacion atrasada", () => {
    const deuda = [liquidacion({ periodo: "2026-08", fechaVencimiento: "2026-08-10" }), liquidacion({})];
    const renglones = renglonesDeMora(contrato, deuda, "2026-10");
    expect(renglones.map((r) => r.descripcion)).toEqual([
      "Punitorio 08-2026: 30 días de atraso (0,50% diario)",
      "Punitorio 09-2026: 20 días de atraso (0,50% diario)",
    ]);
  });
});
