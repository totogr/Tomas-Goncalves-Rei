/*
  Ocupacion de la galeria en un periodo, medida en dias.

  Se mide en dias y no en locales porque es la unica forma de que un alta o una
  baja a mitad de mes se noten. Cuatro de cinco locales ocupados es 80% aunque
  uno se haya ido el dia 18; contando dias, ese mes da 72%, que es lo que
  realmente se alquilo — y es tambien la proporcion que explica por que la
  facturacion del mes no da lo mismo que la del anterior.
*/

import type { Contrato, Local, Periodo } from "./tipos";
import { diasDelPeriodo } from "./periodos";
import { diasVigentesEnPeriodo } from "./prorrateo";

export type Ocupacion = {
  diasOcupados: number;
  /** Cuantos dias-local habria si estuviera todo alquilado el mes entero. */
  diasDisponibles: number;
  /** Entre 0 y 1. */
  proporcion: number;
};

export function ocupacionDelPeriodo(
  locales: Local[],
  contratos: Contrato[],
  periodo: Periodo,
): Ocupacion {
  const delMes = diasDelPeriodo(periodo);
  const diasDisponibles = locales.length * delMes;

  /*
    Se acumula por local y se topea en los dias del mes. Cuando un locatario se
    va el 18 y otro entra el 19, los dos contratos son del mismo local: sumarlos
    sin tope daria mas dias ocupados que dias tiene el mes.
  */
  const porLocal = new Map<string, number>();
  for (const contrato of contratos) {
    const dias = diasVigentesEnPeriodo(contrato, periodo);
    if (dias === 0) continue;
    porLocal.set(contrato.localId, (porLocal.get(contrato.localId) ?? 0) + dias);
  }

  let diasOcupados = 0;
  for (const dias of porLocal.values()) {
    diasOcupados += Math.min(dias, delMes);
  }

  return {
    diasOcupados,
    diasDisponibles,
    proporcion: diasDisponibles === 0 ? 0 : diasOcupados / diasDisponibles,
  };
}
