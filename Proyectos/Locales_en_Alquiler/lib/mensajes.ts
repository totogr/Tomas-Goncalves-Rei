import {
  fechaLegible,
  medioDePago,
  nombrePeriodo,
  numeroRecibo,
  pesos,
  textoIndice,
} from "@/lib/formato";
import { NOMBRE_INDICE } from "@/lib/dominio/indices";
import type { Fecha, IndiceFaltante, Periodo } from "@/lib/dominio/tipos";

/*
  Los mensajes que el administrador le manda al inquilino o al dueño por
  WhatsApp o mail. El sistema no los manda: arma el texto y el link, y el
  administrador aprieta Enviar. Un aviso general no se lee [E2, 42:17]; uno
  directo, con el monto de cada uno, si.

  Viven fuera del dominio porque son presentacion: usan los formatos de
  lib/formato.
*/

export type Mensaje = { asunto: string; texto: string };
export type Canal = "whatsapp" | "mail";
/** El ultimo envio de una clave. `mandadoEl` es el dia en Argentina. */
export type MensajeMandado = { canal: Canal; mandadoEl: Fecha };

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

function sumar(montos: number[]): number {
  return redondear(montos.reduce((s, m) => s + m, 0));
}

/** Une las lineas que corresponden (las `false` se saltean) y pone la firma al pie. */
function armar(asunto: string, lineas: (string | false)[], firma: string): Mensaje {
  const cuerpo = lineas.filter((l): l is string => l !== false).join("\n");
  const pie = firma.trim();
  return { asunto, texto: pie ? `${cuerpo}\n\n${pie}` : cuerpo };
}

// ---------------------------------------------------------------- textos

/** Lo que hace falta de una liquidacion: lo cumplen la hoja y la fila de Cobranzas. */
export type LiquidacionParaMensaje = {
  codigoLocal: string;
  periodo: Periodo;
  fechaVencimiento: Fecha;
  renglones: { descripcion: string; monto: number }[];
  total: number;
  cobrado: number;
  saldo: number;
};

export function mensajeLiquidacion(e: {
  inquilino: string;
  liquidacion: LiquidacionParaMensaje;
  /** Saldo de sus otras liquidaciones de meses anteriores (`deudaAnterior`). */
  deudaAnterior: number;
  firma: string;
}): Mensaje {
  const l = e.liquidacion;
  const mes = nombrePeriodo(l.periodo);
  return armar(
    `Liquidación de ${mes} · ${l.codigoLocal}`,
    [
      `Hola ${e.inquilino}:`,
      `Te pasamos la liquidación de ${mes} de ${l.codigoLocal}.`,
      ...l.renglones.map((r) => `· ${r.descripcion}: ${pesos(r.monto)}`),
      `Total: ${pesos(l.total)} · vence el ${fechaLegible(l.fechaVencimiento)}.`,
      l.cobrado > 0 &&
        (l.saldo > 0
          ? `Ya recibimos ${pesos(l.cobrado)}; queda ${pesos(l.saldo)}.`
          : "Ya está paga, gracias."),
      e.deudaAnterior > 0 && `Además quedan ${pesos(e.deudaAnterior)} de meses anteriores.`,
      "Te adjunto el PDF.",
    ],
    e.firma,
  );
}

/** Lo que debe un inquilino de meses anteriores a `periodo`, de cualquiera de sus contratos. */
export function deudaAnterior(e: {
  locatarioId: string;
  periodo: Periodo;
  deudas: { contratoId: string; periodo: Periodo; saldo: number }[];
  contratos: { id: string; locatarioId: string }[];
}): number {
  const suyos = new Set(e.contratos.filter((c) => c.locatarioId === e.locatarioId).map((c) => c.id));
  return sumar(
    e.deudas
      .filter((d) => suyos.has(d.contratoId) && d.periodo < e.periodo && d.saldo > 0)
      .map((d) => d.saldo),
  );
}

export function mensajeRecibo(e: {
  inquilino: string;
  recibo: {
    numero: number;
    fecha: Fecha;
    monto: number;
    medio: string;
    periodo: Periodo;
    codigoLocal: string;
    saldoDespues: number;
  };
  firma: string;
}): Mensaje {
  const r = e.recibo;
  const numero = numeroRecibo(r.numero);
  return armar(
    `Recibo ${numero} · ${r.codigoLocal}`,
    [
      `Hola ${e.inquilino}:`,
      `Recibimos ${pesos(r.monto)} (${medioDePago(r.medio).toLowerCase()}) el ${fechaLegible(r.fecha)}, ` +
        `a cuenta de la liquidación de ${nombrePeriodo(r.periodo)} de ${r.codigoLocal}. Recibo ${numero}.`,
      r.saldoDespues > 0 ? `Queda un saldo de ${pesos(r.saldoDespues)}.` : "La liquidación quedó paga.",
      "Te adjunto el recibo en PDF.",
    ],
    e.firma,
  );
}

export type DeudaParaMensaje = {
  periodo: Periodo;
  codigoLocal: string;
  fechaVencimiento: Fecha;
  saldo: number;
};

/** Recibe solo las vencidas: filtrarlas es cosa de quien llama, que sabe que dia es hoy. */
export function mensajeDeuda(e: { inquilino: string; deudas: DeudaParaMensaje[]; firma: string }): Mensaje {
  const enOrden = [...e.deudas].sort(
    (a, b) => a.periodo.localeCompare(b.periodo) || a.codigoLocal.localeCompare(b.codigoLocal),
  );
  return armar(
    "Pagos pendientes",
    [
      `Hola ${e.inquilino}:`,
      "Te recordamos que tenés pendiente:",
      ...enOrden.map(
        (d) =>
          `· ${nombrePeriodo(d.periodo)} · ${d.codigoLocal}: ${pesos(d.saldo)} ` +
          `(venció el ${fechaLegible(d.fechaVencimiento)})`,
      ),
      `Total: ${pesos(sumar(enOrden.map((d) => d.saldo)))}.`,
      "Si ya pagaste, no tengas en cuenta este mensaje.",
    ],
    e.firma,
  );
}

/** "25,0": cuanto sube, con un decimal y coma. */
function porcentajeDeAumento(actual: number, nuevo: number): string {
  const pct = actual > 0 ? (nuevo / actual - 1) * 100 : 0;
  return pct.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/*
  El inquilino no lee el contrato y discute el aumento en persona [E2, 41:49]:
  el mensaje le dice la cuenta y de donde sale.
*/
export function mensajeAumento(e: {
  inquilino: string;
  codigoLocal: string;
  periodo: Periodo;
  alquilerActual: number;
  alquilerNuevo: number;
  /** El indice que usa (`indiceDelAjuste`). null si es un % fijo. */
  indice: IndiceFaltante | null;
  firma: string;
}): Mensaje {
  const mes = nombrePeriodo(e.periodo);
  const pct = porcentajeDeAumento(e.alquilerActual, e.alquilerNuevo);
  return armar(
    `Aumento del alquiler de ${e.codigoLocal} desde ${mes}`,
    [
      `Hola ${e.inquilino}:`,
      `Te avisamos que desde ${mes} el alquiler de ${e.codigoLocal} pasa de ` +
        `${pesos(e.alquilerActual)} a ${pesos(e.alquilerNuevo)} (+${pct}%).`,
      e.indice
        ? `Es el aumento por ${NOMBRE_INDICE[e.indice.tipo]} que fija el contrato, ` +
            `calculado con el ${textoIndice(e.indice)}, el último publicado.`
        : `Es el aumento del ${pct}% que fija el contrato.`,
    ],
    e.firma,
  );
}

export function mensajeVencimiento(e: {
  inquilino: string;
  codigoLocal: string;
  fechaFin: Fecha;
  firma: string;
}): Mensaje {
  const fin = fechaLegible(e.fechaFin);
  return armar(
    `Tu contrato de ${e.codigoLocal} termina el ${fin}`,
    [
      `Hola ${e.inquilino}:`,
      `Tu contrato de ${e.codigoLocal} termina el ${fin}. Si querés renovarlo, avisanos y preparamos el nuevo.`,
    ],
    e.firma,
  );
}

/** Los numeros de la rendicion: los calculados, o los congelados si esta pagada. */
export type NumerosRendicion = {
  /** Lo cobrado de las liquidaciones del mes (sin los tardios). */
  totalCobrado: number;
  cobradoMesesAnteriores: number;
  totalGastos: number;
  arreglos?: number;
  retenidoDeposito?: number;
  comision: number;
  netoAlDuenio: number;
  deudores: { codigoLocal: string; saldo: number }[];
};

export function mensajeRendicion(e: {
  propietario: string;
  periodo: Periodo;
  rendicion: NumerosRendicion;
  pagada: { pagadaEl: Fecha; medio: string } | null;
  firma: string;
}): Mensaje {
  const r = e.rendicion;
  const mes = nombrePeriodo(e.periodo);
  return armar(
    `Rendición de ${mes}`,
    [
      `Hola ${e.propietario}:`,
      `Te pasamos la rendición de ${mes}.`,
      `· Cobrado en ${mes}: ${pesos(r.totalCobrado)}`,
      r.cobradoMesesAnteriores > 0 && `· Cobrado de meses ya rendidos: ${pesos(r.cobradoMesesAnteriores)}`,
      `· Gastos: ${pesos(-r.totalGastos)}`,
      (r.arreglos ?? 0) > 0 && `· Arreglos: ${pesos(-(r.arreglos ?? 0))}`,
      (r.retenidoDeposito ?? 0) > 0 && `· Retenido del depósito: ${pesos(r.retenidoDeposito ?? 0)}`,
      `· Comisión: ${pesos(-r.comision)}`,
      `Te corresponden ${pesos(r.netoAlDuenio)}.`,
      e.pagada !== null &&
        `Te lo pagamos el ${fechaLegible(e.pagada.pagadaEl)} (${medioDePago(e.pagada.medio).toLowerCase()}).`,
      r.deudores.length > 0 &&
        `Quedan sin pagar: ${r.deudores.map((d) => `${d.codigoLocal} ${pesos(d.saldo)}`).join(", ")}.`,
      "Te adjunto el detalle en PDF.",
    ],
    e.firma,
  );
}

// ---------------------------------------------------------- telefono y links

/**
 * El numero para wa.me: 549 + codigo de area + numero (13 digitos). Solo
 * Argentina. null si no se le encuentra forma (sin codigo de area, con el 15,
 * vacio): en ese caso se manda por mail o se copia.
 */
export function telefonoParaWhatsApp(telefono: string): string | null {
  let d = telefono.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("54")) {
    d = d.slice(2);
    if (d.startsWith("9")) d = d.slice(1);
  }
  if (d.startsWith("0")) d = d.slice(1);
  return d.length === 10 ? `549${d}` : null;
}

/** El mail sin espacios a los lados, o null si no tiene forma de mail. */
export function mailValido(email: string): string | null {
  const m = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m) ? m : null;
}

export function enlaceWhatsApp(numero: string, texto: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

/** Los saltos de linea van como CRLF: es lo que pide mailto (RFC 6068). */
export function enlaceMail(email: string, mensaje: Mensaje): string {
  const cuerpo = mensaje.texto.replace(/\r?\n/g, "\r\n");
  return (
    `mailto:${email}?subject=${encodeURIComponent(mensaje.asunto)}` +
    `&body=${encodeURIComponent(cuerpo)}`
  );
}

// ------------------------------------------------------------------- claves

/*
  Cada mensaje tiene una clave estable: con ella se anota que se mando y se
  muestra el ultimo envio. El recordatorio de deuda es uno por inquilino.
*/
export const CLAVE_MENSAJE = {
  liquidacion: (liquidacionId: string) => `liquidacion:${liquidacionId}`,
  recibo: (pagoId: string) => `recibo:${pagoId}`,
  deuda: (locatarioId: string) => `deuda:${locatarioId}`,
  aumento: (contratoId: string, periodo: Periodo) => `aumento:${contratoId}:${periodo}`,
  vencimiento: (contratoId: string, fechaFin: Fecha) => `vence:${contratoId}:${fechaFin}`,
  rendicion: (propietarioId: string, periodo: Periodo) => `rendicion:${propietarioId}:${periodo}`,
};

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const PERIODO = "\\d{4}-(0[1-9]|1[0-2])";
const FECHA = "\\d{4}-\\d{2}-\\d{2}";
const FORMAS = [
  `liquidacion:${UUID}`,
  `recibo:${UUID}`,
  `deuda:${UUID}`,
  `aumento:${UUID}:${PERIODO}`,
  `vence:${UUID}:${FECHA}`,
  `rendicion:${UUID}:${PERIODO}`,
].map((f) => new RegExp(`^${f}$`, "i"));

/** Si la clave tiene una de las formas de CLAVE_MENSAJE. La accion no anota otra cosa. */
export function esClaveMensaje(clave: string): boolean {
  return FORMAS.some((r) => r.test(clave));
}
