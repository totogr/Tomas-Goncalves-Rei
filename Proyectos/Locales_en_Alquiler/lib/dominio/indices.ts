/*
  Los indices con que se actualizan los contratos (IPC del INDEC, ICL del
  BCRA). Se cargan a mano mes a mes, tal como se publican: el numero del
  indice, no la variacion. El ajuste compara dos valores de la tabla (ver
  `alquilerVigente` en actualizacion.ts).
*/

import type { Indices, TipoIndice } from "./tipos";

export const NOMBRE_INDICE: Record<TipoIndice, string> = { ipc: "IPC", icl: "ICL" };

export function sinIndices(): Indices {
  return { ipc: new Map(), icl: new Map() };
}

export function validarIndice(b: { tipo: string; periodo: string; valor: number }): string | null {
  if (b.tipo !== "ipc" && b.tipo !== "icl") return "Elegí IPC o ICL.";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(b.periodo)) return "Elegí el mes.";
  if (!(b.valor > 0)) {
    return "El índice tiene que ser mayor a cero: es el número publicado, no la variación.";
  }
  return null;
}
