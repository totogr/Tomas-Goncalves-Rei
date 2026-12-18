import type { Contrato, IndiceFaltante, Indices, Periodo } from "./tipos";
import { mesesEntre, partirPeriodo, periodoDeFecha, sumarMeses } from "./periodos";

/*
  El mes de referencia dice en que meses ajusta el contrato: "cada 6 meses
  desde enero" es enero y julio de cada anio. El ancla es el ultimo de esos
  meses que no es posterior al inicio; desde ahi se cuentan los ajustes, asi
  que el primero cae en el primer mes de ajuste despues de que empieza.

  Antes el ancla era el mes de referencia del anio de inicio, y un contrato que
  empezaba en septiembre con referencia en enero arrancaba con dos aumentos ya
  aplicados.
*/
function periodoAncla(contrato: Contrato): Periodo {
  const inicio = periodoDeFecha(contrato.fechaInicio);
  const cada = contrato.actualizacionPeriodicidadMeses;
  if (cada <= 0) return inicio;

  const { anio } = partirPeriodo(inicio);
  const mes = String(contrato.actualizacionMesAncla).padStart(2, "0");
  const delAnioDeInicio = `${anio}-${mes}`;
  const periodos = Math.floor(mesesEntre(delAnioDeInicio, inicio) / cada);
  return sumarMeses(delAnioDeInicio, periodos * cada);
}

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

export function cantidadActualizaciones(
  contrato: Contrato,
  periodo: Periodo,
): number {
  if (contrato.actualizacionPeriodicidadMeses <= 0) return 0;

  const transcurridos = mesesEntre(periodoAncla(contrato), periodo);
  if (transcurridos <= 0) return 0;

  return Math.floor(transcurridos / contrato.actualizacionPeriodicidadMeses);
}

export function leTocaActualizar(contrato: Contrato, periodo: Periodo): boolean {
  if (contrato.actualizacionPeriodicidadMeses <= 0) return false;

  const transcurridos = mesesEntre(periodoAncla(contrato), periodo);
  if (transcurridos <= 0) return false;

  return transcurridos % contrato.actualizacionPeriodicidadMeses === 0;
}

/** Ajustes aplicados hasta el periodo, sin pasar del mes en que termina el contrato. */
export function ajustesAplicados(contrato: Contrato, periodo: Periodo): number {
  const fin = periodoDeFecha(contrato.fechaFin);
  return cantidadActualizaciones(contrato, periodo < fin ? periodo : fin);
}

/** El alquiler del periodo, o el indice que falta para calcularlo. */
export type AlquilerCalculado =
  | { monto: number; falta: null }
  | { monto: null; falta: IndiceFaltante };

/*
  Con cuantos meses de atraso se toma un indice. El cierre se hace a principio
  de mes, y el INDEC publica el IPC de un mes a mediados del siguiente: al
  cerrar octubre, el ultimo publicado es el de agosto. El ICL sale todos los
  dias, pero usa la misma regla para que haya una sola.
*/
const DESFASE_INDICE = 2;

export function alquilerVigente(
  contrato: Contrato,
  periodo: Periodo,
  indices: Indices,
): AlquilerCalculado {
  const veces = cantidadActualizaciones(contrato, periodo);

  if (contrato.actualizacionTipo === "fijo" || veces === 0) {
    const factor = (1 + contrato.actualizacionPorcentaje) ** veces;
    return { monto: redondear(contrato.alquilerBase * factor), falta: null };
  }

  /*
    Por indice: base x indice(ultimo ajuste - 2) / indice(inicio - 2). La base
    se pacto al empezar, asi que la inflacion se mide desde ahi aunque el ancla
    sea anterior. Cada ajuste se mide contra la misma base, no contra el
    anterior: no se acumula redondeo.
  */
  const tipo = contrato.actualizacionTipo;
  const ancla = periodoAncla(contrato);
  const desde = sumarMeses(periodoDeFecha(contrato.fechaInicio), -DESFASE_INDICE);
  const hasta = sumarMeses(
    ancla,
    veces * contrato.actualizacionPeriodicidadMeses - DESFASE_INDICE,
  );

  const valorDesde = indices[tipo].get(desde);
  if (valorDesde === undefined) return { monto: null, falta: { tipo, periodo: desde } };
  const valorHasta = indices[tipo].get(hasta);
  if (valorHasta === undefined) return { monto: null, falta: { tipo, periodo: hasta } };

  return { monto: redondear((contrato.alquilerBase * valorHasta) / valorDesde), falta: null };
}

/**
 * El indice que uso el ultimo aumento aplicado hasta ese periodo: el `hasta`
 * de `alquilerVigente`. null si el contrato es por porcentaje fijo o si
 * todavia no tuvo ningun aumento. Sirve para decir "ajusto por ICL de agosto".
 */
export function indiceDelAjuste(contrato: Contrato, periodo: Periodo): IndiceFaltante | null {
  if (contrato.actualizacionTipo === "fijo") return null;
  const veces = cantidadActualizaciones(contrato, periodo);
  if (veces === 0) return null;
  return {
    tipo: contrato.actualizacionTipo,
    periodo: sumarMeses(
      periodoAncla(contrato),
      veces * contrato.actualizacionPeriodicidadMeses - DESFASE_INDICE,
    ),
  };
}

export type ProximaActualizacion = {
  periodo: Periodo;
  /** null si falta un indice para calcularlo. */
  alquilerActual: number | null;
  alquilerNuevo: number | null;
  falta: IndiceFaltante | null;
};

/**
 * Cuando le toca el proximo aumento y de cuanto a cuanto pasa.
 *
 * `cantidadActualizaciones` y `leTocaActualizar` miran el pasado y el presente.
 * Esta mira adelante, que es lo que hace falta para que en la pantalla de
 * contratos se vea la condicion de actualizacion aplicada a una fecha concreta
 * y no solo enunciada ("15% cada 6 meses" no dice cuando ni cuanto).
 *
 * Devuelve null si el contrato no ajusta, o si el ajuste caeria despues de que
 * el contrato termine: anunciar una suba que no va a pasar confunde mas de lo
 * que informa. Si es por indice y el indice todavia no se cargo, dice cual
 * falta en vez de inventar un monto.
 */
export function proximaActualizacion(
  contrato: Contrato,
  desde: Periodo,
  indices: Indices,
): ProximaActualizacion | null {
  const cada = contrato.actualizacionPeriodicidadMeses;
  if (cada <= 0) return null;

  const ancla = periodoAncla(contrato);
  const transcurridos = mesesEntre(ancla, desde);

  /*
    El proximo multiplo de la periodicidad estrictamente posterior a `desde`.
    Con transcurridos negativos (todavia no llego el ancla) el primer ajuste es
    un periodo entero despues del ancla, no el ancla mismo.
  */
  const siguiente =
    transcurridos < 0 ? cada : (Math.floor(transcurridos / cada) + 1) * cada;

  const periodo = sumarMeses(ancla, siguiente);
  if (periodo > periodoDeFecha(contrato.fechaFin)) return null;

  const actual = alquilerVigente(contrato, desde, indices);
  const nuevo = alquilerVigente(contrato, periodo, indices);
  return {
    periodo,
    alquilerActual: actual.monto,
    alquilerNuevo: nuevo.monto,
    falta: nuevo.falta ?? actual.falta,
  };
}
