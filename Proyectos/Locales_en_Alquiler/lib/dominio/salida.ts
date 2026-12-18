import { yaTermino } from "./estadoContrato";
import { fechaLegible, periodoDeFecha, sumarDias } from "./periodos";
import type { Contrato, Fecha, Periodo } from "./tipos";

/*
  Liquidacion de salida del deposito en garantia. Supuestos a validar en la
  entrevista 3 (D12): el deposito cubre primero la deuda y despues los daños
  (S5); lo retenido por daños va al dueño (S4); si no alcanza para los daños,
  la diferencia se arregla fuera del sistema (S7).
*/

const NOMBRE_MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function nombreMes(periodo: Periodo): string {
  const [anio, mes] = periodo.split("-").map(Number);
  return `${NOMBRE_MESES[mes - 1]} ${anio}`;
}

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

export type CuentaDeSalida = {
  deposito: number;
  /** Lo que el deposito paga de cada liquidacion, de la mas vieja a la mas nueva. */
  cubre: { liquidacionId: string; monto: number }[];
  deudaCubierta: number;
  /** La deuda que el deposito no alcanzo a cubrir: el inquilino la sigue debiendo. */
  deudaQueQueda: number;
  totalDescuentos: number;
  /** Lo que se retiene por daños: va al dueño. */
  retenido: number;
  /** Los daños que el deposito no alcanzo a cubrir. */
  descuentosSinCubrir: number;
  aDevolver: number;
};

export function liquidacionDeSalida(e: {
  deposito: number;
  deudas: { liquidacionId: string; periodo: Periodo; saldo: number }[];
  descuentos: { concepto: string; monto: number }[];
}): CuentaDeSalida {
  let queda = e.deposito;
  const cubre: { liquidacionId: string; monto: number }[] = [];
  const enOrden = [...e.deudas].filter((d) => d.saldo > 0).sort((a, b) => a.periodo.localeCompare(b.periodo));
  for (const d of enOrden) {
    if (queda <= 0) break;
    const monto = redondear(Math.min(d.saldo, queda));
    cubre.push({ liquidacionId: d.liquidacionId, monto });
    queda = redondear(queda - monto);
  }
  const deuda = redondear(enOrden.reduce((s, d) => s + d.saldo, 0));
  const deudaCubierta = redondear(cubre.reduce((s, c) => s + c.monto, 0));
  const totalDescuentos = redondear(e.descuentos.reduce((s, d) => s + d.monto, 0));
  const retenido = redondear(Math.min(totalDescuentos, queda));

  return {
    deposito: e.deposito,
    cubre,
    deudaCubierta,
    deudaQueQueda: redondear(deuda - deudaCubierta),
    totalDescuentos,
    retenido,
    descuentosSinCubrir: redondear(totalDescuentos - retenido),
    aDevolver: redondear(queda - retenido),
  };
}

/** El mismo inquilino sigue en la propiedad con un contrato que empieza al dia siguiente. */
export function fueRenovado(c: Contrato, contratos: Contrato[]): boolean {
  const siguiente = sumarDias(c.fechaFin, 1);
  return contratos.some(
    (o) => o.id !== c.id && o.localId === c.localId && o.locatarioId === c.locatarioId && o.fechaInicio === siguiente,
  );
}

/** Por que todavia no se puede liquidar la salida. null si se puede. */
export function motivoParaNoLiquidar(e: {
  contrato: Contrato;
  contratos: Contrato[];
  hoy: Fecha;
  /** Si ya se cerro el mes del ultimo dia del contrato. */
  ultimoMesCerrado: boolean;
  yaTieneSalida: boolean;
}): string | null {
  const c = e.contrato;
  if (e.yaTieneSalida) return "La salida ya está liquidada.";
  if (!((c.depositoMonto ?? 0) > 0)) return "Este contrato no tiene depósito.";
  if (!yaTermino(c, e.hoy)) return `Se habilita cuando termine el contrato, el ${fechaLegible(c.fechaFin)}.`;
  if (fueRenovado(c, e.contratos)) {
    return `El depósito pasó a la renovación del ${fechaLegible(sumarDias(c.fechaFin, 1))}: se liquida cuando termine esa.`;
  }
  if (!e.ultimoMesCerrado) {
    return `Cerrá ${nombreMes(periodoDeFecha(c.fechaFin))} antes de liquidar la salida: es el último mes del contrato.`;
  }
  return null;
}
