import type {
  Contrato,
  CriterioProrrateoGastos,
  Fecha,
  Indices,
  Local,
  Periodo,
  Renglon,
} from "./tipos";
import { alquilerVigente } from "./actualizacion";
import {
  diasVigentesEnPeriodo,
  factorProrrateo,
  parteDeGastos,
} from "./prorrateo";
import { renglonesDeMora, type LiquidacionAnterior } from "./mora";
import { fechaEnPeriodo, diasDelPeriodo, periodoLegible } from "./periodos";
import { renglonDeArreglo } from "./arreglos";

/** Lo que hace falta para repartir los gastos comunes del grupo de una propiedad. */
export type GastosDelGrupo = {
  criterio: CriterioProrrateoGastos;
  /** Todas las propiedades del grupo, ocupadas o no. */
  locales: Local[];
  /** Gastos del grupo en el periodo. */
  total: number;
};

export type EntradaLiquidacion = {
  periodo: Periodo;
  local: Local;
  contrato: Contrato;
  /** El grupo de gastos de la propiedad. null si no esta en ninguno: no paga gastos comunes. */
  gastos: GastosDelGrupo | null;
  /** Lo que declaro el local. null si no declaro o si no tiene componente variable. */
  facturacionDeclarada: number | null;
  /** Liquidaciones anteriores del mismo inquilino en esta propiedad. De ahi sale la mora. */
  deudaAnterior: LiquidacionAnterior[];
  /** Los indices cargados, para los contratos que ajustan por IPC o ICL. */
  indices: Indices;
  /** La nota si se perdono la mora de este mes. */
  moraPerdonada?: string | null;
  /** Arreglos que pago el inquilino y se le descuentan este mes. */
  arreglos?: { descripcion: string; monto: number }[];
};

export type ResultadoLiquidacion = {
  renglones: Renglon[];
  total: number;
  fechaVencimiento: Fecha;
};

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

/** El renglon que descuenta toda la mora. null si no tiene mora. */
export function renglonDePerdon(renglones: Renglon[], nota: string): Renglon | null {
  const mora = redondear(renglones.filter((r) => r.tipo === "mora").reduce((s, r) => s + r.monto, 0));
  if (mora <= 0) return null;
  return { tipo: "mora_perdonada", descripcion: `Mora perdonada · ${nota}`, monto: -mora };
}

export function armarLiquidacion(
  entrada: EntradaLiquidacion,
): ResultadoLiquidacion {
  const {
    periodo,
    local,
    contrato,
    gastos,
    facturacionDeclarada,
    deudaAnterior,
    indices,
  } = entrada;

  const renglones: Renglon[] = [];

  const factor = factorProrrateo(contrato, periodo);
  const dias = diasVigentesEnPeriodo(contrato, periodo);
  const esParcial = factor < 1;
  const sufijo = esParcial
    ? ` (prorrateado ${dias} dias de ${diasDelPeriodo(periodo)})`
    : "";

  // 1. Alquiler, con la actualizacion que corresponda y prorrateado por dias.
  // El cierre no llega aca si falta un indice: lo deja afuera y lo avisa.
  const alquiler = alquilerVigente(contrato, periodo, indices);
  if (alquiler.falta) {
    throw new Error(
      `Falta el indice ${alquiler.falta.tipo} de ${alquiler.falta.periodo} para ${local.codigo}`,
    );
  }
  renglones.push({
    tipo: "alquiler",
    descripcion: `Alquiler ${periodoLegible(periodo)}${sufijo}`,
    monto: redondear(alquiler.monto * factor),
  });

  // 2. Componente variable, si el contrato lo tiene y hay facturacion declarada.
  if (contrato.tieneComponenteVariable && facturacionDeclarada !== null) {
    renglones.push({
      tipo: "variable",
      descripcion:
        `Componente variable ${periodoLegible(periodo)} ` +
        `(${(contrato.porcentajeFacturacion * 100).toFixed(1)}% sobre facturacion declarada)`,
      monto: redondear(facturacionDeclarada * contrato.porcentajeFacturacion),
    });
  }

  // 3. Gastos comunes, solo si la propiedad esta en un grupo. Prorrateados por
  // dias, como el alquiler. Sin grupo no hay renglon: ni siquiera en $0.
  if (gastos) {
    const parte = parteDeGastos(local, gastos.locales, gastos.total, gastos.criterio);
    renglones.push({
      tipo: "gastos_comunes",
      descripcion: `Gastos comunes ${periodoLegible(periodo)}${sufijo}`,
      monto: redondear(parte * factor),
    });
  }

  // 4. Mora, segun lo que pacto el contrato. No se prorratea: es deuda vieja.
  renglones.push(...renglonesDeMora(contrato, deudaAnterior, periodo));

  // 5. La mora perdonada se descuenta entera. Se guarda aparte, asi que volver
  // a cerrar el mes la vuelve a aplicar.
  if (entrada.moraPerdonada) {
    const perdon = renglonDePerdon(renglones, entrada.moraPerdonada);
    if (perdon) renglones.push(perdon);
  }

  // 6. Los arreglos que pago el inquilino: se le descuentan. Se guardan aparte,
  // asi que volver a cerrar el mes los vuelve a aplicar.
  for (const a of entrada.arreglos ?? []) renglones.push(renglonDeArreglo(a));

  const total = redondear(renglones.reduce((suma, r) => suma + r.monto, 0));

  return {
    renglones,
    total,
    fechaVencimiento: fechaEnPeriodo(periodo, contrato.diaVencimiento),
  };
}
