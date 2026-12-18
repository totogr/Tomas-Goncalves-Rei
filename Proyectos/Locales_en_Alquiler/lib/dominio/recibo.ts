/*
  Los dos papeles de una liquidacion.

  La hoja es lo que hay que pagar: se le manda al inquilino antes de que pague
  y lista los recibos ya emitidos. El recibo es de un pago: cuando el inquilino
  paga, se lleva el suyo, con su numero y su fecha (E. los hace a mano por
  triplicado [E2, 34:09]). Si paga en dos veces, son dos recibos.
*/

import type { Fecha, Periodo, Renglon } from "./tipos";
import type { ServicioDelMes } from "./servicios";

export type PagoConNumero = {
  id: string;
  numero: number;
  fecha: Fecha;
  monto: number;
  medio: string;
};

export type LiquidacionParaDocumentos = {
  id: string;
  periodo: Periodo;
  fechaEmision: Fecha;
  fechaVencimiento: Fecha;
  total: number;
  renglones: Renglon[];
};

export type HojaLiquidacion = {
  periodo: Periodo;
  codigoLocal: string;
  fechaEmision: Fecha;
  fechaVencimiento: Fecha;
  renglones: Renglon[];
  total: number;
  /** Por fecha y numero. */
  recibos: PagoConNumero[];
  cobrado: number;
  saldo: number;
  /** Vacio si esta liquidacion no lleva los servicios del mes. */
  servicios: ServicioDelMes[];
};

export type Recibo = {
  numero: number;
  /** La del pago, no la del dia en que se descarga. */
  fecha: Fecha;
  monto: number;
  medio: string;
  periodo: Periodo;
  codigoLocal: string;
  fechaVencimiento: Fecha;
  /** El detalle de la liquidacion a la que se imputa el pago. */
  renglones: Renglon[];
  total: number;
  /** Lo pagado de esta liquidacion antes de este pago. */
  pagadoAntes: number;
  saldoDespues: number;
  servicios: ServicioDelMes[];
};

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

function sumar(montos: number[]): number {
  return redondear(montos.reduce((suma, m) => suma + m, 0));
}

function enOrden(pagos: PagoConNumero[]): PagoConNumero[] {
  return [...pagos].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.numero - b.numero);
}

export function armarHoja(
  liquidacion: LiquidacionParaDocumentos,
  pagos: PagoConNumero[],
  codigoLocal: string,
  servicios: ServicioDelMes[],
): HojaLiquidacion {
  const recibos = enOrden(pagos);
  const cobrado = sumar(recibos.map((p) => p.monto));
  return {
    periodo: liquidacion.periodo,
    codigoLocal,
    fechaEmision: liquidacion.fechaEmision.slice(0, 10),
    fechaVencimiento: liquidacion.fechaVencimiento.slice(0, 10),
    renglones: liquidacion.renglones,
    total: liquidacion.total,
    recibos,
    cobrado,
    saldo: Math.max(0, redondear(liquidacion.total - cobrado)),
    servicios,
  };
}

/** null si el pago no es de esta liquidacion. */
export function armarRecibo(
  liquidacion: LiquidacionParaDocumentos,
  pagos: PagoConNumero[],
  pagoId: string,
  codigoLocal: string,
  servicios: ServicioDelMes[],
): Recibo | null {
  const ordenados = enOrden(pagos);
  const i = ordenados.findIndex((p) => p.id === pagoId);
  if (i < 0) return null;

  const pago = ordenados[i];
  const pagadoAntes = sumar(ordenados.slice(0, i).map((p) => p.monto));
  return {
    numero: pago.numero,
    fecha: pago.fecha.slice(0, 10),
    monto: pago.monto,
    medio: pago.medio,
    periodo: liquidacion.periodo,
    codigoLocal,
    fechaVencimiento: liquidacion.fechaVencimiento.slice(0, 10),
    renglones: liquidacion.renglones,
    total: liquidacion.total,
    pagadoAntes,
    saldoDespues: Math.max(0, redondear(liquidacion.total - pagadoAntes - pago.monto)),
    servicios,
  };
}
