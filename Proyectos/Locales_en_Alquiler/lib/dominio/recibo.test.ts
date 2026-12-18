import { describe, it, expect } from "vitest";
import { armarHoja, armarRecibo, type PagoConNumero } from "./recibo";
import type { ServicioDelMes } from "./servicios";

const liquidacion = {
  id: "q1",
  periodo: "2026-08",
  fechaEmision: "2026-08-01",
  fechaVencimiento: "2026-08-05",
  total: 694200,
  renglones: [
    { tipo: "alquiler" as const, descripcion: "Alquiler 08-2026", monto: 547200 },
    { tipo: "gastos_comunes" as const, descripcion: "Gastos comunes 08-2026", monto: 147000 },
  ],
};

const pagos: PagoConNumero[] = [
  { id: "p2", numero: 9, fecha: "2026-08-20", monto: 194200, medio: "efectivo" },
  { id: "p1", numero: 7, fecha: "2026-08-11", monto: 400000, medio: "transferencia" },
];

describe("armarHoja", () => {
  it("lista los recibos por fecha, con lo cobrado y el saldo", () => {
    const h = armarHoja(liquidacion, pagos, "D-02", []);
    expect(h.recibos.map((r) => r.numero)).toEqual([7, 9]);
    expect(h.cobrado).toBe(594200);
    expect(h.saldo).toBe(100000);
  });

  it("sin pagos no tiene recibos y debe todo", () => {
    const h = armarHoja(liquidacion, [], "D-02", []);
    expect(h.recibos).toEqual([]);
    expect(h.saldo).toBe(694200);
  });

  it("lleva la fecha de emision, no la de hoy", () => {
    expect(armarHoja(liquidacion, [], "D-02", []).fechaEmision).toBe("2026-08-01");
  });

  it("lleva los servicios que le pasan", () => {
    const gas: ServicioDelMes = {
      servicio: { id: "s1", localId: "l1", nombre: "Gas", meses: "todos", desde: "2026-06", hasta: null },
      estado: { tipo: "debe" },
    };
    expect(armarHoja(liquidacion, pagos, "D-02", [gas]).servicios).toEqual([gas]);
  });
});

describe("armarRecibo", () => {
  it("el primer pago: su numero, su fecha y el saldo que dejo", () => {
    const r = armarRecibo(liquidacion, pagos, "p1", "D-02", [])!;
    expect(r.numero).toBe(7);
    expect(r.fecha).toBe("2026-08-11");
    expect(r.monto).toBe(400000);
    expect(r.pagadoAntes).toBe(0);
    expect(r.saldoDespues).toBe(294200);
  });

  it("el segundo pago cuenta el anterior", () => {
    const r = armarRecibo(liquidacion, pagos, "p2", "D-02", [])!;
    expect(r.pagadoAntes).toBe(400000);
    expect(r.saldoDespues).toBe(100000);
  });

  it("dos pagos el mismo dia se ordenan por numero", () => {
    const mismoDia: PagoConNumero[] = [
      { id: "b", numero: 12, fecha: "2026-08-11", monto: 100, medio: "efectivo" },
      { id: "a", numero: 11, fecha: "2026-08-11", monto: 200, medio: "efectivo" },
    ];
    expect(armarRecibo(liquidacion, mismoDia, "b", "D-02", [])!.pagadoAntes).toBe(200);
  });

  it("el saldo nunca es negativo", () => {
    const deMas: PagoConNumero[] = [
      { id: "x", numero: 1, fecha: "2026-08-11", monto: 800000, medio: "efectivo" },
    ];
    expect(armarRecibo(liquidacion, deMas, "x", "D-02", [])!.saldoDespues).toBe(0);
  });

  it("un pago que no es de esta liquidacion no tiene recibo aca", () => {
    expect(armarRecibo(liquidacion, pagos, "otro", "D-02", [])).toBeNull();
  });
});
