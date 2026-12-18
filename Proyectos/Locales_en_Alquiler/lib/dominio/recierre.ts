/*
  Volver a cerrar un mes.

  Antes se borraban las liquidaciones del periodo y se creaban de nuevo, y los
  pagos se borraban con ellas (on delete cascade). Ahora cada liquidacion se
  actualiza en su lugar, por contrato, y sus pagos y recibos quedan. Si un
  contrato ya no entra en el mes (se le adelanto la baja) y su liquidacion
  tenia cobros, el cierre no se hace: no se borra nunca un cobro.
*/

export type LiquidacionExistente = {
  id: string;
  contratoId: string;
  codigoLocal: string;
  conPagos: boolean;
};

export type PlanRecierre = {
  actualizar: { id: string; contratoId: string }[];
  /** contratoIds que todavia no tienen liquidacion en el periodo. */
  crear: string[];
  /** ids de liquidaciones sin pagos que ya no corresponden. */
  borrar: string[];
  /** Codigos de las propiedades con cobros cuyo contrato ya no entra. */
  bloqueadas: string[];
};

export function planDeRecierre(
  existentes: LiquidacionExistente[],
  nuevas: { contratoId: string }[],
): PlanRecierre {
  const siguen = new Set(nuevas.map((n) => n.contratoId));
  const yaEstan = new Set(existentes.map((e) => e.contratoId));
  const sobran = existentes.filter((e) => !siguen.has(e.contratoId));

  return {
    actualizar: existentes
      .filter((e) => siguen.has(e.contratoId))
      .map((e) => ({ id: e.id, contratoId: e.contratoId })),
    crear: nuevas.map((n) => n.contratoId).filter((c) => !yaEstan.has(c)),
    borrar: sobran.filter((e) => !e.conPagos).map((e) => e.id),
    bloqueadas: sobran.filter((e) => e.conPagos).map((e) => e.codigoLocal),
  };
}

export type EstadoSegunPagos = "emitida" | "parcial" | "pagada";

export function estadoSegunPagos(total: number, cobrado: number): EstadoSegunPagos {
  if (cobrado >= total) return "pagada";
  return cobrado > 0 ? "parcial" : "emitida";
}
