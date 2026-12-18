/*
  Dar de baja un propietario o una propiedad no borra nada: deja de aparecer
  en las listas y en los meses posteriores, y sigue en su historia y en los
  meses anteriores (las rendiciones viejas no cambian).
*/

import type { Contrato, Fecha, GrupoGastos, Local, Locatario, Periodo, Propietario } from "./tipos";
import { fechaLegible, periodoDeFecha } from "./periodos";

type ConBaja = { dadoDeBajaEl?: Fecha | null };

/** Activo en un mes: sin baja, o dado de baja ese mes o despues. */
export function activoEn(x: ConBaja, periodo: Periodo): boolean {
  return !x.dadoDeBajaEl || periodoDeFecha(x.dadoDeBajaEl) >= periodo;
}

/** Activo un dia: sin baja, o con la baja despues de ese dia. */
export function activoElDia(x: ConBaja, fecha: Fecha): boolean {
  return !x.dadoDeBajaEl || x.dadoDeBajaEl > fecha.slice(0, 10);
}

/** null si se puede dar de baja en esa fecha; si no, el motivo para mostrar. */
export function motivoParaNoDarDeBajaPropiedad(
  local: Local,
  contratos: Contrato[],
  locatarios: Locatario[],
  grupos: GrupoGastos[],
  fecha: Fecha,
): string | null {
  // `fechaFin` ya es el fin efectivo: una baja de contrato la adelanta.
  const sigue = contratos
    .filter((c) => c.localId === local.id && c.fechaFin >= fecha)
    .sort((a, b) => b.fechaFin.localeCompare(a.fechaFin))[0];
  if (sigue) {
    const quien = locatarios.find((t) => t.id === sigue.locatarioId)?.razonSocial ?? "un inquilino";
    return `Tiene el contrato de ${quien} hasta el ${fechaLegible(sigue.fechaFin)}.`;
  }
  if (local.grupoId) {
    const grupo = grupos.find((g) => g.id === local.grupoId)?.nombre ?? "de gastos";
    return `Está en el grupo ${grupo}: sacala del grupo primero, para que se reacomoden los coeficientes.`;
  }
  return null;
}

export function motivoParaNoDarDeBajaPropietario(
  propietario: Propietario,
  locales: Local[],
  fecha: Fecha,
): string | null {
  const activas = locales.filter(
    (l) => l.propietarioId === propietario.id && activoElDia(l, fecha),
  );
  if (activas.length === 0) return null;
  const cuantas = activas.length === 1 ? "1 propiedad" : `${activas.length} propiedades`;
  return `Tiene ${cuantas} sin dar de baja: ${activas.map((l) => l.codigo).join(", ")}.`;
}
