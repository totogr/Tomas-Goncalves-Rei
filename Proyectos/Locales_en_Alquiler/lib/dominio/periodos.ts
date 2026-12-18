import type { Fecha, Periodo } from "./tipos";

export function partirPeriodo(periodo: Periodo): { anio: number; mes: number } {
  const [anio, mes] = periodo.split("-").map(Number);
  return { anio, mes };
}

export function diasDelPeriodo(periodo: Periodo): number {
  const { anio, mes } = partirPeriodo(periodo);
  // El dia 0 del mes siguiente es el ultimo dia de este mes.
  return new Date(anio, mes, 0).getDate();
}

export function mesesEntre(desde: Periodo, hasta: Periodo): number {
  const a = partirPeriodo(desde);
  const b = partirPeriodo(hasta);
  return (b.anio - a.anio) * 12 + (b.mes - a.mes);
}

export function periodoDeFecha(fecha: Fecha): Periodo {
  return fecha.slice(0, 7);
}

export function periodoAnterior(periodo: Periodo): Periodo {
  const { anio, mes } = partirPeriodo(periodo);
  if (mes === 1) return `${anio - 1}-12`;
  return `${anio}-${String(mes - 1).padStart(2, "0")}`;
}

/** Corre un periodo n meses. Acepta negativos para ir hacia atras. */
export function sumarMeses(periodo: Periodo, n: number): Periodo {
  const { anio, mes } = partirPeriodo(periodo);
  // Se trabaja en meses absolutos desde el anio 0 para no arrastrar el signo.
  const total = anio * 12 + (mes - 1) + n;
  const anioFinal = Math.floor(total / 12);
  const mesFinal = total - anioFinal * 12 + 1;
  return `${anioFinal}-${String(mesFinal).padStart(2, "0")}`;
}

/**
 * El dia de calendario anterior.
 *
 * Se ancla a las 12 UTC y no a medianoche: con medianoche, cualquier maquina
 * con huso negativo (toda America) cae en el dia previo al construir la fecha y
 * la resta da dos dias.
 */
export function diaAnterior(fecha: Fecha): Fecha {
  const d = new Date(`${fecha.slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

const MS_POR_DIA = 86_400_000;

/** Dias de calendario de `desde` a `hasta`. Negativo si `hasta` es anterior. */
export function diasEntre(desde: Fecha, hasta: Fecha): number {
  const a = Date.parse(`${desde.slice(0, 10)}T12:00:00Z`);
  const b = Date.parse(`${hasta.slice(0, 10)}T12:00:00Z`);
  return Math.round((b - a) / MS_POR_DIA);
}

/** La fecha n dias despues. Anclada a las 12 UTC por lo mismo que diaAnterior. */
export function sumarDias(fecha: Fecha, n: number): Fecha {
  const d = new Date(`${fecha.slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function fechaEnPeriodo(periodo: Periodo, dia: number): Fecha {
  const diaValido = Math.min(dia, diasDelPeriodo(periodo));
  return `${periodo}-${String(diaValido).padStart(2, "0")}`;
}

/** La misma fecha n meses despues. Si ese dia no existe (31 de febrero), el ultimo del mes. */
export function sumarMesesFecha(fecha: Fecha, n: number): Fecha {
  const periodo = sumarMeses(periodoDeFecha(fecha), n);
  return fechaEnPeriodo(periodo, Number(fecha.slice(8, 10)));
}

/** Meses enteros de `desde` a `hasta`: del 16-11 al 16-12 es 1, al 15-12 es 0. */
export function mesesCompletos(desde: Fecha, hasta: Fecha): number {
  const meses = mesesEntre(periodoDeFecha(desde), periodoDeFecha(hasta));
  return Number(hasta.slice(8, 10)) < Number(desde.slice(8, 10)) ? meses - 1 : meses;
}

/*
  Los periodos y fechas se GUARDAN siempre en ISO ("2026-03", "2026-03-12"):
  asi ordenan y comparan bien como texto, que es de lo que dependen el motor y
  las consultas. Estas dos funciones son solo para mostrarlos.
*/

/** "2026-03" -> "03-2026" */
export function periodoLegible(periodo: Periodo): string {
  const [anio, mes] = periodo.split("-");
  return `${mes}-${anio}`;
}

/** "2026-03-12" -> "12-03-2026" */
export function fechaLegible(fecha: Fecha): string {
  const [anio, mes, dia] = fecha.slice(0, 10).split("-");
  return `${dia}-${mes}-${anio}`;
}

const ZONA_ARGENTINA = "America/Argentina/Buenos_Aires";

/**
 * La fecha de calendario en Argentina para un instante dado.
 *
 * `toISOString()` da la fecha UTC: despues de las 21 en Buenos Aires ya dice
 * el dia siguiente, y un pago de las 22 quedaba registrado con fecha de manana.
 * Recibe el instante como argumento para que el dominio siga sin leer el reloj.
 */
export function fechaArgentina(instante: Date): Fecha {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA_ARGENTINA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instante);
  const parte = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? "";
  return `${parte("year")}-${parte("month")}-${parte("day")}`;
}

const MES_VALIDO = /^\d{4}-(0[1-9]|1[0-2])$/;

function esMes(valor: string | undefined): valor is Periodo {
  return valor !== undefined && MES_VALIDO.test(valor) && Number(valor.slice(0, 4)) >= 2000;
}

/**
 * El mes que muestra una pantalla: el que viene en la URL; si no, el ultimo
 * que se eligio en cualquier pantalla; si no, el actual. Asi, al pasar de
 * Cierre a Cobranzas se sigue viendo el mismo mes. Lo que no es un mes valido
 * se ignora.
 */
export function periodoAMostrar(
  deLaUrl: string | undefined,
  guardado: string | undefined,
  actual: Periodo,
): Periodo {
  if (esMes(deLaUrl)) return deLaUrl;
  if (esMes(guardado)) return guardado;
  return actual;
}
