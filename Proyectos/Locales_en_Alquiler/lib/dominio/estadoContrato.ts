/*
  El estado de un contrato, deducido de sus fechas.

  Antes se guardaba en la base una vez y no se recalculaba: un contrato vencido
  seguia "vigente" para siempre, y su local no se podia volver a alquilar. Aca
  se calcula cada vez, con `hoy` como argumento, asi que no puede quedar viejo.

  "Dado de baja" y "finalizado" se distinguen por `fechaFinPactada`: solo la
  tiene el contrato al que se le adelanto el fin.
*/

import type { Contrato, Fecha } from "./tipos";
import { fechaLegible, sumarDias } from "./periodos";

export type EstadoContrato = "por_empezar" | "vigente" | "dado_de_baja" | "finalizado";

export function estadoContrato(c: Contrato, hoy: Fecha): EstadoContrato {
  const dia = hoy.slice(0, 10);
  if (dia < c.fechaInicio) return "por_empezar";
  if (dia <= c.fechaFin) return "vigente";
  return c.fechaFinPactada ? "dado_de_baja" : "finalizado";
}

/** El contrato ya no rige: se cumplio el plazo o se dio de baja. */
export function yaTermino(c: Contrato, hoy: Fecha): boolean {
  const estado = estadoContrato(c, hoy);
  return estado === "dado_de_baja" || estado === "finalizado";
}

/** El dia en que se va, si tiene una baja cargada que todavia no ocurrio. */
export function bajaProgramada(c: Contrato, hoy: Fecha): Fecha | null {
  if (!c.fechaFinPactada) return null;
  return yaTermino(c, hoy) ? null : c.fechaFin;
}

/**
 * Si el local no tiene ningun contrato que cubra esa fecha.
 *
 * No mira hacia adelante: si el alta pisa un contrato futuro, lo frena
 * `validarContrato`, que es donde se controlan los solapamientos.
 */
export function libreEl(localId: string, contratos: Contrato[], fecha: Fecha): boolean {
  return contratoDelDia(localId, contratos, fecha) === null;
}

/** El contrato que rige ese dia en la propiedad. null si esta vacia. */
export function contratoDelDia(localId: string, contratos: Contrato[], fecha: Fecha): Contrato | null {
  const dia = fecha.slice(0, 10);
  return (
    contratos.find((c) => c.localId === localId && c.fechaInicio <= dia && dia <= c.fechaFin) ??
    null
  );
}

/** El primer contrato que empieza despues de ese dia: una renovacion ya cargada. */
export function contratoSiguiente(localId: string, contratos: Contrato[], fecha: Fecha): Contrato | null {
  const dia = fecha.slice(0, 10);
  return (
    contratos
      .filter((c) => c.localId === localId && c.fechaInicio > dia)
      .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))[0] ?? null
  );
}

/** Lo que se muestra de un contrato terminado. null si todavia rige. */
export function etiquetaTerminado(c: Contrato, hoy: Fecha): string | null {
  switch (estadoContrato(c, hoy)) {
    case "dado_de_baja":
      return (
        `dado de baja el ${fechaLegible(c.fechaFin)} · ` +
        `pactado hasta ${fechaLegible(c.fechaFinPactada ?? c.fechaFin)}`
      );
    case "finalizado":
      return `finalizado el ${fechaLegible(c.fechaFin)}`;
    default:
      return null;
  }
}

/**
 * Si tiene sentido ofrecer renovarlo: todavia rige, no tiene una baja cargada
 * y la propiedad no tiene ya un contrato que empiece despues.
 */
export function puedeRenovarse(c: Contrato, contratos: Contrato[], hoy: Fecha): boolean {
  if (yaTermino(c, hoy) || c.fechaFinPactada) return false;
  return !contratos.some((o) => o.localId === c.localId && o.fechaInicio > c.fechaFin);
}

/** El fin del contrato que lo renovo: mismo inquilino, desde el dia siguiente. */
export function renovadoHasta(c: Contrato, contratos: Contrato[]): Fecha | null {
  const siguiente = contratos.find(
    (o) =>
      o.localId === c.localId &&
      o.locatarioId === c.locatarioId &&
      o.fechaInicio === sumarDias(c.fechaFin, 1),
  );
  return siguiente?.fechaFin ?? null;
}
