import type { Propietario } from "./tipos";

/*
  Las pantallas que listan propiedades, contratos o liquidaciones las muestran
  en bloques, uno por propietario, y se pueden filtrar por uno solo desde el
  menu. Estas funciones no saben que se lista: reciben de quien es cada fila.
*/

export type Bloque<T> = { propietario: Propietario; items: T[] };

/** Las filas de un propietario, o todas si no hay filtro. */
export function soloDe<T>(
  items: T[],
  propietarioDe: (item: T) => string | undefined,
  filtro: string | null,
): T[] {
  return filtro === null ? items : items.filter((item) => propietarioDe(item) === filtro);
}

/**
 * Un bloque por propietario, ordenados por nombre, sin bloques vacios. Dentro
 * de cada bloque las filas quedan en el orden en que llegaron.
 */
export function agruparPorPropietario<T>(
  items: T[],
  propietarioDe: (item: T) => string | undefined,
  propietarios: Propietario[],
): Bloque<T>[] {
  const porId = new Map<string, T[]>();
  for (const item of items) {
    const id = propietarioDe(item);
    // Toda propiedad tiene dueno (la base lo exige): una fila sin dueno conocido
    // no puede llegar aca.
    if (id === undefined) continue;
    porId.set(id, [...(porId.get(id) ?? []), item]);
  }
  return [...propietarios]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    .flatMap((p) => {
      const suyos = porId.get(p.id);
      return suyos ? [{ propietario: p, items: suyos }] : [];
    });
}

/**
 * El filtro guardado, solo si es uno de los propietarios que ve la cuenta. Si
 * se cambio de cuenta o se borro el propietario, vuelve a "Todos" (null).
 */
export function propietarioElegido(
  id: string | undefined,
  propietarios: { id: string }[],
): string | null {
  return id && propietarios.some((p) => p.id === id) ? id : null;
}
