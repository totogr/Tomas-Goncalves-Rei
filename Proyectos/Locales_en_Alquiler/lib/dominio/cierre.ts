import type {
  Contrato,
  GrupoGastos,
  IndiceFaltante,
  Indices,
  Local,
  Parametros,
  Periodo,
  Renglon,
  TipoActualizacion,
} from "./tipos";
import { armarLiquidacion, type GastosDelGrupo } from "./liquidacion";
import { alquilerVigente, indiceDelAjuste, leTocaActualizar } from "./actualizacion";
import { diasVigentesEnPeriodo, parteDeGastos } from "./prorrateo";
import { diasDelPeriodo, sumarMeses } from "./periodos";
import type { LiquidacionAnterior } from "./mora";

export type EntradaCierre = {
  periodo: Periodo;
  /** Todas las propiedades, de todos los propietarios. */
  locales: Local[];
  contratos: Contrato[];
  /** Los grupos de gastos de todos los propietarios. */
  grupos: GrupoGastos[];
  /** Gastos del periodo de cada grupo (ver `totalGastosPorGrupo`). */
  gastosPorGrupo: Map<string, number>;
  facturacionPorContrato: Map<string, number>;
  /** Por contrato, las liquidaciones anteriores del mismo inquilino en la misma propiedad. */
  deudaPorContrato: Map<string, LiquidacionAnterior[]>;
  parametros: Parametros;
  indices: Indices;
  /** Por contrato, la nota de la mora perdonada del periodo. */
  moraPerdonadaPorContrato?: Map<string, string>;
  /** Por contrato, los arreglos que pago el inquilino y se descuentan este mes. */
  arreglosPorContrato?: Map<string, { descripcion: string; monto: number }[]>;
};

export type LiquidacionCalculada = {
  localId: string;
  codigoLocal: string;
  contratoId: string;
  periodo: Periodo;
  fechaVencimiento: string;
  renglones: Renglon[];
  total: number;
  /** Si a este contrato le tocaba ajustar el alquiler justo en este periodo. */
  actualizoEstePeriodo: boolean;
  /** Como ajusta el contrato, para que la pantalla diga "ajusto por IPC". */
  actualizacionTipo: TipoActualizacion;
  /** El indice que uso el aumento de este periodo. null si no ajusto o si es por %. */
  indiceDelAjuste: IndiceFaltante | null;

  /*
    Los tres datos que siguen no cambian ningun importe: existen para que la
    pantalla pueda explicar de donde salio el numero sin recalcularlo por su
    cuenta. Un total que no se puede justificar no sirve para discutirlo con
    el locatario, que es para lo que se usa.
  */

  /** Dias que el contrato estuvo vigente dentro del periodo. */
  diasVigentes: number;
  diasDelPeriodo: number;
  /** El contrato no cubrio el mes entero: entro o salio a mitad de periodo. */
  esParcial: boolean;
  /** Alquiler que regia el mes anterior. Solo si ajusto en este periodo. */
  alquilerAnterior: number | null;
  /** Alquiler del periodo, sin prorratear. */
  alquilerDelPeriodo: number;
};

export type ResultadoCierre = {
  periodo: Periodo;
  liquidaciones: LiquidacionCalculada[];
  totalFacturado: number;
  /**
   * Por grupo, la parte de los gastos que les tocaba a sus propiedades sin
   * contrato. No se le cobra a nadie: la paga el dueno del grupo.
   */
  gastosVacantesPorGrupo: Map<string, number>;
  /**
   * Indices que faltan cargar, con las propiedades que los necesitan. Esos
   * contratos quedan afuera de `liquidaciones` y el cierre no se puede
   * confirmar hasta cargarlos.
   */
  indicesFaltantes: (IndiceFaltante & { codigos: string[] })[];
};

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

export function calcularCierre(entrada: EntradaCierre): ResultadoCierre {
  const localPorId = new Map(entrada.locales.map((l) => [l.id, l]));
  // Lo que necesita cada grupo para repartir, armado una sola vez.
  const gastosDeGrupo = new Map<string, GastosDelGrupo>(
    entrada.grupos.map((g) => [
      g.id,
      {
        criterio: g.criterioProrrateo,
        locales: entrada.locales.filter((l) => l.grupoId === g.id),
        total: entrada.gastosPorGrupo.get(g.id) ?? 0,
      },
    ]),
  );
  const gastosDe = (local: Local): GastosDelGrupo | null =>
    local.grupoId ? (gastosDeGrupo.get(local.grupoId) ?? null) : null;
  const liquidaciones: LiquidacionCalculada[] = [];
  const faltantes = new Map<string, IndiceFaltante & { codigos: string[] }>();
  // Las que quedan afuera por falta de un indice no estan vacias: no suman gastos de vacantes.
  const localesSinIndice = new Set<string>();

  for (const contrato of entrada.contratos) {
    // Un contrato entra al cierre solo si estuvo vigente aunque sea un dia.
    if (diasVigentesEnPeriodo(contrato, entrada.periodo) === 0) continue;

    const local = localPorId.get(contrato.localId);
    if (!local) continue;

    const alquiler = alquilerVigente(contrato, entrada.periodo, entrada.indices);
    if (alquiler.falta) {
      const clave = `${alquiler.falta.tipo}:${alquiler.falta.periodo}`;
      const faltante = faltantes.get(clave) ?? { ...alquiler.falta, codigos: [] };
      faltante.codigos.push(local.codigo);
      faltantes.set(clave, faltante);
      localesSinIndice.add(local.id);
      continue;
    }

    const { renglones, total, fechaVencimiento } = armarLiquidacion({
      periodo: entrada.periodo,
      local,
      contrato,
      gastos: gastosDe(local),
      facturacionDeclarada:
        entrada.facturacionPorContrato.get(contrato.id) ?? null,
      deudaAnterior: entrada.deudaPorContrato.get(contrato.id) ?? [],
      indices: entrada.indices,
      moraPerdonada: entrada.moraPerdonadaPorContrato?.get(contrato.id) ?? null,
      arreglos: entrada.arreglosPorContrato?.get(contrato.id) ?? [],
    });

    const dias = diasVigentesEnPeriodo(contrato, entrada.periodo);
    const delMes = diasDelPeriodo(entrada.periodo);
    const ajusto = leTocaActualizar(contrato, entrada.periodo);

    liquidaciones.push({
      localId: local.id,
      codigoLocal: local.codigo,
      contratoId: contrato.id,
      periodo: entrada.periodo,
      fechaVencimiento,
      renglones,
      total,
      actualizoEstePeriodo: ajusto,
      actualizacionTipo: contrato.actualizacionTipo,
      indiceDelAjuste: ajusto ? indiceDelAjuste(contrato, entrada.periodo) : null,
      diasVigentes: dias,
      diasDelPeriodo: delMes,
      esParcial: dias < delMes,
      alquilerAnterior: ajusto
        ? alquilerVigente(contrato, sumarMeses(entrada.periodo, -1), entrada.indices).monto
        : null,
      alquilerDelPeriodo: alquiler.monto,
    });
  }

  // Los gastos de las propiedades sin contrato vigente no se le cobran a nadie:
  // quedan a cargo del dueno, grupo por grupo.
  const localesOcupados = new Set([...liquidaciones.map((l) => l.localId), ...localesSinIndice]);
  const gastosVacantesPorGrupo = new Map<string, number>();
  for (const local of entrada.locales) {
    if (localesOcupados.has(local.id)) continue;
    const grupoId = local.grupoId;
    const gastos = gastosDe(local);
    if (!grupoId || !gastos) continue;
    const parte = parteDeGastos(local, gastos.locales, gastos.total, gastos.criterio);
    gastosVacantesPorGrupo.set(
      grupoId,
      redondear((gastosVacantesPorGrupo.get(grupoId) ?? 0) + parte),
    );
  }

  return {
    periodo: entrada.periodo,
    liquidaciones: liquidaciones.sort((a, b) =>
      a.codigoLocal.localeCompare(b.codigoLocal),
    ),
    totalFacturado: redondear(
      liquidaciones.reduce((suma, l) => suma + l.total, 0),
    ),
    gastosVacantesPorGrupo,
    indicesFaltantes: [...faltantes.values()].sort((a, b) =>
      `${a.tipo}${a.periodo}`.localeCompare(`${b.tipo}${b.periodo}`),
    ),
  };
}
