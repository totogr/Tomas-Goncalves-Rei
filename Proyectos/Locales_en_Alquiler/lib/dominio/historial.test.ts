import { describe, it, expect } from "vitest";
import { armarHistorial, type LiquidacionDelLocal } from "./historial";

const HOY = "2026-09-21";

const julio: LiquidacionDelLocal = {
  id: "jul",
  periodo: "2026-07",
  locatario: "Optica Vision",
  fechaVencimiento: "2026-07-10",
  total: 280000,
  pagos: [{ fecha: "2026-07-10", monto: 280000, medio: "transferencia" }],
};
const agosto: LiquidacionDelLocal = {
  id: "ago",
  periodo: "2026-08",
  locatario: "Optica Vision",
  fechaVencimiento: "2026-08-10",
  total: 280000,
  pagos: [{ fecha: "2026-08-17", monto: 280000, medio: "transferencia" }],
};
const septiembre: LiquidacionDelLocal = {
  id: "sep",
  periodo: "2026-09",
  locatario: "Optica Vision",
  fechaVencimiento: "2026-09-10",
  total: 280000,
  pagos: [{ fecha: "2026-09-12", monto: 100000, medio: "efectivo" }],
};

function mes(h: ReturnType<typeof armarHistorial>, id: string) {
  return h.meses.find((m) => m.id === id)!;
}

describe("armarHistorial", () => {
  it("ordena del mes mas nuevo al mas viejo", () => {
    const h = armarHistorial([julio, septiembre, agosto], HOY);
    expect(h.meses.map((m) => m.periodo)).toEqual(["2026-09", "2026-08", "2026-07"]);
  });

  it("un mes pagado el dia del vencimiento esta a termino", () => {
    const m = mes(armarHistorial([julio], HOY), "jul");
    expect(m.estado).toBe("a_termino");
    expect(m.diasDeAtraso).toBe(0);
    expect(m.saldo).toBe(0);
  });

  it("un mes saldado tarde lleva el atraso del ultimo pago", () => {
    const m = mes(armarHistorial([agosto], HOY), "ago");
    expect(m.estado).toBe("pago_tarde");
    expect(m.diasDeAtraso).toBe(7);
  });

  it("un mes con saldo vencido debe desde el vencimiento hasta hoy", () => {
    const m = mes(armarHistorial([septiembre], HOY), "sep");
    expect(m.estado).toBe("debe");
    expect(m.cobrado).toBe(100000);
    expect(m.saldo).toBe(180000);
    expect(m.diasDeAtraso).toBe(11);
  });

  it("un mes con saldo que todavia no vencio esta pendiente", () => {
    const m = mes(
      armarHistorial([{ ...septiembre, fechaVencimiento: "2026-09-25", pagos: [] }], HOY),
      "sep",
    );
    expect(m.estado).toBe("pendiente");
    expect(m.diasDeAtraso).toBe(0);
  });

  it("calcula el atraso de cada pago, ordenados por fecha", () => {
    const enCuotas: LiquidacionDelLocal = {
      ...julio,
      pagos: [
        { fecha: "2026-07-24", monto: 140000, medio: "efectivo" },
        { fecha: "2026-07-10", monto: 140000, medio: "transferencia" },
      ],
    };
    const m = mes(armarHistorial([enCuotas], HOY), "jul");
    expect(m.pagos.map((p) => p.diasDeAtraso)).toEqual([0, 14]);
    expect(m.estado).toBe("pago_tarde");
    expect(m.diasDeAtraso).toBe(14);
  });

  it("resume la cuenta del local", () => {
    const h = armarHistorial([julio, agosto, septiembre], HOY);
    expect(h.deuda).toBe(180000);
    expect(h.mesesATermino).toBe(1);
    expect(h.mesesLiquidados).toBe(3);
    expect(h.atrasoPromedio).toBe(4); // (0 + 7) / 2 redondeado
    expect(h.ultimoPago).toEqual({
      fecha: "2026-09-12",
      monto: 100000,
      medio: "efectivo",
    });
  });

  it("sin liquidaciones no hay deuda ni ultimo pago", () => {
    const h = armarHistorial([], HOY);
    expect(h.meses).toEqual([]);
    expect(h.deuda).toBe(0);
    expect(h.atrasoPromedio).toBe(0);
    expect(h.ultimoPago).toBeNull();
  });
});
