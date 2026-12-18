/*
  Rendicion al dueno: una por propietario.

  Cada propiedad es de un solo propietario, asi que entre todas las rendiciones
  del mes suman exactamente lo que se cobro. Cada una lleva la comision de su
  propietario y los gastos de sus grupos; si no tiene grupos, no tiene gastos.
  La comision, desde la v3, es solo sobre el alquiler (ver `baseDeComision`).
*/

import type {
  Fecha,
  GrupoGastos,
  Local,
  Parametros,
  Periodo,
  Propietario,
  Rendicion,
} from "./tipos";
import { sumarMeses } from "./periodos";

export type PagoARendir = { id: string; monto: number; rendicionId: string | null };

/** Lo que hace falta de cada liquidacion del periodo. */
export type LiquidacionARendir = {
  localId: string;
  codigoLocal: string;
  total: number;
  cobrado: number;
  saldo: number;
  /** Alquiler y parte variable: lo unico que comisiona desde la v3. */
  comisionable: number;
  /** Para marcar cuales se le rinden al dueño. Sin pagos, no marca ninguno. */
  pagos?: PagoARendir[];
};

/** De un mes anterior, con pagos que todavia no se le rindieron al dueño. */
export type LiquidacionAnteriorARendir = LiquidacionARendir & {
  periodo: Periodo;
  pagos: PagoARendir[];
};

/** Un arreglo que pago la administracion, del mes que se rinde. */
export type ArregloARendir = { localId: string; codigoLocal: string; descripcion: string; monto: number };

export type RendicionPagada = {
  id: string;
  propietarioId: string;
  periodo: Periodo;
  pagadaEl: Fecha;
  medio: string;
  totalCobrado: number;
  cobradoMesesAnteriores: number;
  totalGastos: number;
  gastosLocalesVacantes: number;
  comision: number;
  netoAlDuenio: number;
  arreglos?: number;
  retenidoDeposito?: number;
};

export type EntradaRendiciones = {
  periodo: Periodo;
  propietarios: Propietario[];
  locales: Local[];
  grupos: GrupoGastos[];
  liquidaciones: LiquidacionARendir[];
  gastosPorGrupo: Map<string, number>;
  gastosVacantesPorGrupo: Map<string, number>;
  parametros: Parametros;
  /** Liquidaciones de meses anteriores con pagos sin rendir. */
  anteriores?: LiquidacionAnteriorARendir[];
  pagadas?: RendicionPagada[];
  arreglos?: ArregloARendir[];
  /** Lo retenido del deposito en las salidas del mes, por propiedad. */
  retenidos?: { localId: string; monto: number }[];
};

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

function sumar(montos: number[]): number {
  return montos.reduce((suma, m) => suma + m, 0);
}

/** Lo que comisiona de una liquidacion: alquiler y parte variable. Ni gastos comunes ni mora. */
export function montoComisionable(renglones: { tipo: string; monto: number }[]): number {
  return redondear(
    sumar(renglones.filter((r) => r.tipo === "alquiler" || r.tipo === "variable").map((r) => r.monto)),
  );
}

/** Si en ese mes la comision es solo sobre el alquiler (D2, E2: "comisionamos solo el alquiler"). */
export function rigeSoloAlquiler(periodo: Periodo, parametros: Parametros): boolean {
  const desde = parametros.comisionSoloAlquilerDesde;
  return desde === null || periodo >= desde;
}

/*
  Sobre que se calcula la comision. Con la regla vieja, todo lo cobrado (o
  facturado). Con la nueva, solo el alquiler: si la base es lo cobrado y pago
  una parte, se toma la misma proporcion del alquiler.
*/
function baseDeComision(
  liquidaciones: LiquidacionARendir[],
  periodo: Periodo,
  parametros: Parametros,
): number {
  const sobreCobrado = parametros.baseComision === "cobrado";
  if (!rigeSoloAlquiler(periodo, parametros)) {
    return sumar(liquidaciones.map((l) => (sobreCobrado ? l.cobrado : l.total)));
  }
  return sumar(
    liquidaciones.map((l) => {
      if (!sobreCobrado) return l.comisionable;
      if (l.total <= 0) return 0;
      return (l.comisionable * Math.min(l.cobrado, l.total)) / l.total;
    }),
  );
}

/** El primer mes despues de `periodo` sin rendicion pagada de ese dueño. */
function primerSinPagar(periodo: Periodo, pagados: Set<Periodo>): Periodo {
  let mes = sumarMeses(periodo, 1);
  while (pagados.has(mes)) mes = sumarMeses(mes, 1);
  return mes;
}

/*
  Cobros tardios: pagos sin rendir de un mes cuya rendicion ya se le pago al
  dueño. Van en la primera rendicion sin pagar despues de ese mes, y en
  ninguna otra. Si el mes del cobro no se rindio, se quedan en su mes.
*/
function tardiosDe(
  propietarioId: string,
  entrada: EntradaRendiciones,
  propietarioDe: Map<string, string>,
) {
  const pagados = new Set(
    (entrada.pagadas ?? []).filter((r) => r.propietarioId === propietarioId).map((r) => r.periodo),
  );
  return (entrada.anteriores ?? []).flatMap((l) => {
    if (propietarioDe.get(l.localId) !== propietarioId) return [];
    if (!pagados.has(l.periodo)) return [];
    if (primerSinPagar(l.periodo, pagados) !== entrada.periodo) return [];
    return l.pagos
      .filter((p) => p.rendicionId === null)
      .map((p) => ({ liquidacion: l, pago: p }));
  });
}

/** La comision de un cobro tardio: como se comisionaba su mes. */
function comisionableTardio(l: LiquidacionAnteriorARendir, monto: number, parametros: Parametros): number {
  if (parametros.baseComision === "facturado") return 0; // ya se comisiono al facturar
  if (!rigeSoloAlquiler(l.periodo, parametros)) return monto;
  return l.total > 0 ? (monto * l.comisionable) / l.total : 0;
}

export function sePuedeDeshacer(r: RendicionPagada, pagadas: RendicionPagada[]): boolean {
  return !pagadas.some((o) => o.propietarioId === r.propietarioId && o.periodo > r.periodo);
}

export function gastosCerrados(propietarioId: string, periodo: Periodo, pagadas: RendicionPagada[]): boolean {
  return pagadas.some((r) => r.propietarioId === propietarioId && r.periodo === periodo);
}

export function calcularRendiciones(entrada: EntradaRendiciones): Rendicion[] {
  const propietarioDe = new Map(entrada.locales.map((l) => [l.id, l.propietarioId]));

  return [...entrada.propietarios]
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map((p) => {
      const suyas = entrada.liquidaciones.filter(
        (l) => propietarioDe.get(l.localId) === p.id,
      );
      const grupos = entrada.grupos.filter((g) => g.propietarioId === p.id);

      const totalCobrado = sumar(suyas.map((l) => l.cobrado));
      const totalGastos = sumar(grupos.map((g) => entrada.gastosPorGrupo.get(g.id) ?? 0));
      const vacantes = sumar(
        grupos.map((g) => entrada.gastosVacantesPorGrupo.get(g.id) ?? 0),
      );

      const base = baseDeComision(suyas, entrada.periodo, entrada.parametros);
      const tardios = tardiosDe(p.id, entrada, propietarioDe);
      const cobradoMesesAnteriores = sumar(tardios.map((t) => t.pago.monto));
      const baseTardios = sumar(
        tardios.map((t) => comisionableTardio(t.liquidacion, t.pago.monto, entrada.parametros)),
      );
      const comision = redondear((base + baseTardios) * p.comisionPorcentaje);
      const arreglos = (entrada.arreglos ?? []).filter((a) => propietarioDe.get(a.localId) === p.id);
      const totalArreglos = sumar(arreglos.map((a) => a.monto));
      const retenido = sumar(
        (entrada.retenidos ?? []).filter((r) => propietarioDe.get(r.localId) === p.id).map((r) => r.monto),
      );

      return {
        propietarioId: p.id,
        periodo: entrada.periodo,
        // Redondeamos tambien lo que entra: son sumas de montos con centavos y
        // JavaScript les deja cola binaria. Sin esto se guarda 9766483.950000001.
        totalCobrado: redondear(totalCobrado),
        totalGastos: redondear(totalGastos),
        gastosLocalesVacantes: redondear(vacantes),
        comision,
        cobradoMesesAnteriores: redondear(cobradoMesesAnteriores),
        tardios: tardios.map((t) => ({
          codigoLocal: t.liquidacion.codigoLocal,
          periodo: t.liquidacion.periodo,
          monto: t.pago.monto,
        })),
        pagoIds: [
          ...suyas.flatMap((l) => (l.pagos ?? []).filter((x) => x.rendicionId === null).map((x) => x.id)),
          ...tardios.map((t) => t.pago.id),
        ],
        detalle: [...suyas]
          .sort((a, b) => a.codigoLocal.localeCompare(b.codigoLocal))
          .map((l) => ({ codigoLocal: l.codigoLocal, total: l.total, cobrado: l.cobrado, saldo: l.saldo })),
        arreglos: redondear(totalArreglos),
        detalleArreglos: arreglos.map((a) => ({ codigoLocal: a.codigoLocal, descripcion: a.descripcion, monto: a.monto })),
        retenidoDeposito: redondear(retenido),
        netoAlDuenio: redondear(
          totalCobrado + cobradoMesesAnteriores + retenido - totalGastos - totalArreglos - comision,
        ),
        deudores: suyas
          .filter((l) => l.saldo > 0)
          .map((l) => ({ codigoLocal: l.codigoLocal, saldo: l.saldo }))
          .sort((a, b) => b.saldo - a.saldo),
      };
    });
}
