/*
  Borradores armados desde un contrato que ya existe: para editarlo y para
  renovarlo. Son el mismo BorradorContrato que sale del formulario, asi las
  dos pantallas reusan el formulario y la validacion del alta.
*/

import type { BorradorContrato } from "./contratoNuevo";
import type { Contrato, Indices, Local, Locatario } from "./tipos";
import { alquilerVigente } from "./actualizacion";
import {
  diaAnterior,
  mesesCompletos,
  partirPeriodo,
  periodoDeFecha,
  sumarDias,
  sumarMesesFecha,
} from "./periodos";

export function borradorDeContrato(
  contrato: Contrato,
  local: Local,
  locatario: Locatario,
): BorradorContrato {
  return {
    localId: contrato.localId,
    rubro: local.descripcion,
    locatarioId: locatario.id,
    razonSocial: locatario.razonSocial,
    cuit: locatario.cuit,
    email: locatario.email,
    telefono: locatario.telefono,
    fechaInicio: contrato.fechaInicio,
    fechaFin: contrato.fechaFin,
    alquilerBase: contrato.alquilerBase,
    actualizacionTipo: contrato.actualizacionTipo,
    actualizacionPeriodicidadMeses: contrato.actualizacionPeriodicidadMeses,
    actualizacionPorcentaje: contrato.actualizacionPorcentaje,
    actualizacionMesAncla: contrato.actualizacionMesAncla,
    tieneComponenteVariable: contrato.tieneComponenteVariable,
    porcentajeFacturacion: contrato.porcentajeFacturacion,
    diaVencimiento: contrato.diaVencimiento,
    moraTipo: contrato.moraTipo,
    moraTasa: contrato.moraTasa,
    depositoMonto: contrato.depositoMonto ?? 0,
    depositoRecibidoEl: contrato.depositoRecibidoEl ?? null,
  };
}

/**
 * El contrato que sigue: misma propiedad, mismo inquilino y mismas
 * condiciones, desde el dia siguiente al fin y por la misma cantidad de meses.
 *
 * Arranca con el alquiler que rige en el ultimo mes del viejo (si ese mes pide
 * un indice que falta, con la base del viejo; se corrige en el formulario), y
 * cuenta los ajustes desde su propio mes de inicio.
 */
export function borradorDeRenovacion(
  contrato: Contrato,
  local: Local,
  locatario: Locatario,
  indices: Indices,
): BorradorContrato {
  const inicio = sumarDias(contrato.fechaFin, 1);
  const meses = Math.max(1, mesesCompletos(contrato.fechaInicio, inicio));
  const ultimo = alquilerVigente(contrato, periodoDeFecha(contrato.fechaFin), indices);

  return {
    ...borradorDeContrato(contrato, local, locatario),
    fechaInicio: inicio,
    fechaFin: diaAnterior(sumarMesesFecha(inicio, meses)),
    alquilerBase: ultimo.monto ?? contrato.alquilerBase,
    actualizacionMesAncla: partirPeriodo(periodoDeFecha(inicio)).mes,
  };
}
