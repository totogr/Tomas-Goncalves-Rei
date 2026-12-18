import type { Fecha, Periodo } from "./tipos";
import { diasEntre } from "./periodos";

/*
  La cuenta de un local mes por mes: que se le liquido, que pago, cuando y con
  cuantos dias de atraso. Sigue al local y no al contrato, asi se ve tambien a
  los inquilinos anteriores ("ese local siempre pago tarde").
*/

export type PagoRegistrado = { fecha: Fecha; monto: number; medio: string };

export type LiquidacionDelLocal = {
  id: string;
  periodo: Periodo;
  locatario: string;
  fechaVencimiento: Fecha;
  total: number;
  pagos: PagoRegistrado[];
};

export type EstadoMes = "a_termino" | "pago_tarde" | "debe" | "pendiente";

export type MesDelHistorial = {
  id: string;
  periodo: Periodo;
  locatario: string;
  fechaVencimiento: Fecha;
  total: number;
  cobrado: number;
  saldo: number;
  estado: EstadoMes;
  /**
   * pago_tarde: atraso del pago que lo termino de saldar.
   * debe: dias desde el vencimiento hasta hoy.
   * a_termino y pendiente: 0.
   */
  diasDeAtraso: number;
  pagos: (PagoRegistrado & { diasDeAtraso: number })[];
};

export type Historial = {
  meses: MesDelHistorial[];
  deuda: number;
  mesesATermino: number;
  mesesLiquidados: number;
  /** Promedio del atraso de los meses saldados, en dias enteros. */
  atrasoPromedio: number;
  ultimoPago: PagoRegistrado | null;
};

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

function armarMes(l: LiquidacionDelLocal, hoy: Fecha): MesDelHistorial {
  const vence = l.fechaVencimiento.slice(0, 10);
  const pagos = [...l.pagos]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((p) => ({ ...p, diasDeAtraso: Math.max(0, diasEntre(vence, p.fecha)) }));

  const cobrado = redondear(pagos.reduce((s, p) => s + p.monto, 0));
  const saldo = Math.max(0, redondear(l.total - cobrado));

  let estado: EstadoMes;
  let diasDeAtraso: number;
  if (saldo === 0) {
    const ultimo = pagos[pagos.length - 1];
    diasDeAtraso = ultimo ? ultimo.diasDeAtraso : 0;
    estado = diasDeAtraso > 0 ? "pago_tarde" : "a_termino";
  } else if (vence < hoy.slice(0, 10)) {
    estado = "debe";
    diasDeAtraso = diasEntre(vence, hoy);
  } else {
    estado = "pendiente";
    diasDeAtraso = 0;
  }

  return {
    id: l.id,
    periodo: l.periodo,
    locatario: l.locatario,
    fechaVencimiento: vence,
    total: l.total,
    cobrado,
    saldo,
    estado,
    diasDeAtraso,
    pagos,
  };
}

export function armarHistorial(
  liquidaciones: LiquidacionDelLocal[],
  hoy: Fecha,
): Historial {
  const meses = [...liquidaciones]
    .sort((a, b) => b.periodo.localeCompare(a.periodo))
    .map((l) => armarMes(l, hoy));

  const saldados = meses.filter((m) => m.saldo === 0);
  const atrasoPromedio =
    saldados.length === 0
      ? 0
      : Math.round(saldados.reduce((s, m) => s + m.diasDeAtraso, 0) / saldados.length);

  const ultimoPago = liquidaciones
    .flatMap((l) => l.pagos)
    .reduce<PagoRegistrado | null>((u, p) => (!u || p.fecha > u.fecha ? p : u), null);

  return {
    meses,
    deuda: redondear(meses.reduce((s, m) => s + m.saldo, 0)),
    mesesATermino: meses.filter((m) => m.estado === "a_termino").length,
    mesesLiquidados: meses.length,
    atrasoPromedio,
    ultimoPago,
  };
}
