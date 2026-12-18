/*
  Baja anticipada de un contrato.

  Es la contraparte de `contratoNuevo.ts`: ahi se valida el alta, aca la baja.
  Vive en el dominio por la misma razon — que una baja no pueda ser anterior al
  inicio, o que poner la fecha ya pactada no sea una baja, son reglas del
  negocio y no del formulario.

  No borra nada. Dar de baja es adelantar la fecha de fin: el contrato sigue
  existiendo, con sus liquidaciones emitidas, y el ultimo mes se liquida
  prorrateado por los dias que estuvo vigente. De eso ya se encarga
  `prorrateo.ts`; aca solo se calcula para poder mostrarlo antes de confirmar.
*/

import type { Contrato, Fecha, Periodo } from "./tipos";
import { diasDelPeriodo, fechaLegible, mesesEntre, periodoDeFecha } from "./periodos";
import { yaTermino } from "./estadoContrato";
import { diasVigentesEnPeriodo } from "./prorrateo";

/** Lo que sale del formulario de baja. */
export type BorradorRescision = {
  /** Ultimo dia de vigencia. Reemplaza a la fecha de fin pactada. */
  fechaFin: Fecha;
};

export type ErroresRescision = Partial<Record<keyof BorradorRescision, string>>;

export function validarRescision(
  borrador: BorradorRescision,
  contrato: Contrato,
  hoy: Fecha,
): ErroresRescision {
  const errores: ErroresRescision = {};

  if (yaTermino(contrato, hoy)) {
    errores.fechaFin = `Este contrato ya terminó el ${fechaLegible(contrato.fechaFin)}.`;
    return errores;
  }

  if (!borrador.fechaFin) {
    errores.fechaFin = "Poné hasta qué día estuvo vigente el contrato.";
    return errores;
  }

  if (borrador.fechaFin < contrato.fechaInicio) {
    errores.fechaFin = `El contrato empezó el ${contrato.fechaInicio}: la baja no puede ser antes.`;
    return errores;
  }

  if (borrador.fechaFin >= contrato.fechaFin) {
    errores.fechaFin =
      "Una baja es anticipada: la fecha tiene que ser anterior al fin pactado.";
  }

  return errores;
}

export type EfectoRescision = {
  /** Ultimo periodo que se va a liquidar. */
  periodoFinal: Periodo;
  diasQueSeLiquidan: number;
  diasDelMes: number;
  ultimoMesEsParcial: boolean;
  /** Meses que el contrato deja de cumplir respecto de lo pactado. */
  mesesSinCumplir: number;
};

/**
 * Que pasa si se da de baja en esa fecha.
 *
 * Existe para poder mostrarlo antes de confirmar. La baja es irreversible desde
 * la pantalla, asi que conviene que se vea que el ultimo mes sale prorrateado
 * y no entero.
 */
export function efectoDeRescision(
  contrato: Contrato,
  fechaFin: Fecha,
): EfectoRescision {
  const periodoFinal = periodoDeFecha(fechaFin);
  const comoQuedaria: Contrato = { ...contrato, fechaFin };

  const diasQueSeLiquidan = diasVigentesEnPeriodo(comoQuedaria, periodoFinal);
  const diasDelMes = diasDelPeriodo(periodoFinal);

  return {
    periodoFinal,
    diasQueSeLiquidan,
    diasDelMes,
    ultimoMesEsParcial: diasQueSeLiquidan < diasDelMes,
    mesesSinCumplir: Math.max(
      0,
      mesesEntre(periodoFinal, periodoDeFecha(contrato.fechaFin)),
    ),
  };
}
