import { diasVigentesEnPeriodo } from "./prorrateo";
import type { Contrato, Fecha, Periodo, Renglon } from "./tipos";

/*
  Arreglos de una propiedad (un termotanque, una canilla). E. los descuenta del
  recibo del alquiler y quedan en el recibo y en la carpeta [E2, 06:53-08:44].

  - Si lo pago el inquilino, se le descuenta de la liquidacion de un mes: el
    dueño cobra menos y lo absorbe en su rendicion. La comision sigue siendo
    sobre el alquiler entero (S1, a validar en la entrevista 3).
  - Si lo pago la administracion, se descuenta de la rendicion del dueño.
*/

export type QuienPago = "inquilino" | "administracion";

export type Arreglo = {
  id: string;
  localId: string;
  /** El contrato al que se le descuenta. null si lo pago la administracion sin inquilino. */
  contratoId: string | null;
  fecha: Fecha;
  descripcion: string;
  monto: number;
  pagadoPor: QuienPago;
  /** El mes en que se descuenta. */
  periodo: Periodo;
};

export function renglonDeArreglo(a: { descripcion: string; monto: number }): Renglon {
  return { tipo: "arreglo", descripcion: `Arreglo · ${a.descripcion}`, monto: -a.monto };
}

/** El contrato de la propiedad en ese mes. Si hubo dos (uno se fue y entro otro), el ultimo. */
export function contratoDelMes(localId: string, contratos: Contrato[], periodo: Periodo): Contrato | null {
  const delMes = contratos
    .filter((c) => c.localId === localId && diasVigentesEnPeriodo(c, periodo) > 0)
    .sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio));
  return delMes[0] ?? null;
}

/** Los que pago el inquilino, por contrato: los aplica el cierre. */
export function arreglosPorContrato(arreglos: Arreglo[]): Map<string, { descripcion: string; monto: number }[]> {
  const mapa = new Map<string, { descripcion: string; monto: number }[]>();
  for (const a of arreglos) {
    if (a.pagadoPor !== "inquilino" || !a.contratoId) continue;
    mapa.set(a.contratoId, [...(mapa.get(a.contratoId) ?? []), { descripcion: a.descripcion, monto: a.monto }]);
  }
  return mapa;
}

/** Por que no se puede cargar el arreglo en ese mes. null si se puede. */
export function motivoParaNoDescontar(e: {
  /** El mes como se lee: "octubre 2026". */
  mes: string;
  pagadoPor: QuienPago;
  monto: number;
  /** Si en ese mes hay un contrato en la propiedad. */
  hayContrato: boolean;
  /** La liquidacion de ese contrato en ese mes, si ya se cerro. */
  liquidacion: { saldo: number } | null;
  /** Si la rendicion de ese mes al dueño ya esta pagada. */
  rendicionPagada: boolean;
}): string | null {
  if (e.pagadoPor === "inquilino") {
    if (!e.hayContrato) {
      return `En ${e.mes} no hay inquilino en la propiedad: lo tuvo que pagar la administración.`;
    }
    if (e.liquidacion && e.liquidacion.saldo < e.monto) {
      return `La liquidación de ${e.mes} ya está paga: elegí el mes que viene.`;
    }
    return null;
  }
  if (e.rendicionPagada) return `La rendición de ${e.mes} ya está pagada: cargalo en el mes que viene.`;
  return null;
}
