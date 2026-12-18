import type { Contrato, Fecha, Periodo, Renglon } from "./tipos";
import { fechaEnPeriodo, periodoAnterior, periodoLegible, sumarDias } from "./periodos";

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

/**
 * Una liquidacion anterior del mismo inquilino en la misma propiedad, con sus
 * pagos. Es la deuda que puede generar mora: la de otro inquilino no.
 */
export type LiquidacionAnterior = {
  periodo: Periodo;
  fechaVencimiento: Fecha;
  total: number;
  pagos: { fecha: Fecha; monto: number }[];
};

export function saldoImpago(totalLiquidacion: number, pagos: number[]): number {
  const cobrado = pagos.reduce((suma, p) => suma + p, 0);
  return redondear(Math.max(0, totalLiquidacion - cobrado));
}

export function calcularMora(saldo: number, tasaMensual: number): number {
  return redondear(saldo * tasaMensual);
}

/*
  Separadores de miles, sin Intl.
  El motor no depende del locale del navegador ni de la maquina donde corre:
  esta descripcion se guarda en la base y tiene que salir siempre igual.
*/
export function conSeparadores(monto: number): string {
  const [entera, decimal] = monto.toFixed(2).split(".");
  return `${entera.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${decimal}`;
}

/** 0.005 -> "0,50%". Sin Intl, por lo mismo que conSeparadores. */
function tasaLegible(tasa: number): string {
  return `${(tasa * 100).toFixed(2).replace(".", ",")}%`;
}

/** Los renglones de mora de la liquidacion del periodo. Vacio si no corresponde. */
export function renglonesDeMora(
  contrato: Contrato,
  deuda: LiquidacionAnterior[],
  periodo: Periodo,
): Renglon[] {
  switch (contrato.moraTipo) {
    case "ninguna":
      return [];
    case "mensual":
      return moraMensual(contrato.moraTasa, deuda);
    case "diaria":
      return punitoriosDiarios(contrato.moraTasa, deuda, periodo);
  }
}

/** La de siempre: la tasa sobre todo lo que quedo impago. */
function moraMensual(tasa: number, deuda: LiquidacionAnterior[]): Renglon[] {
  const saldo = redondear(
    deuda.reduce(
      (suma, l) => suma + saldoImpago(l.total, l.pagos.map((p) => p.monto)),
      0,
    ),
  );
  if (saldo <= 0) return [];
  return [
    {
      tipo: "mora",
      descripcion: `Mora sobre saldo impago de ${conSeparadores(saldo)}`,
      monto: calcularMora(saldo, tasa),
    },
  ];
}

/*
  Punitorio por dia de atraso.

  Se cobran los dias que cayeron en el mes anterior al que se liquida: asi un
  pago tarde se cobra en la liquidacion siguiente, y una deuda que sigue impaga
  suma los dias de cada mes en la liquidacion del mes que viene, sin repetir
  ninguno. Un dia cuenta si es posterior al vencimiento y lo que seguia impago
  al empezar ese dia (el total menos los pagos de dias anteriores) es mayor que
  cero; suma la tasa sobre ese impago. Un pago del dia 11 cuenta como hecho al
  final del 11: el 11 se cobra.
*/
function punitoriosDiarios(
  tasa: number,
  deuda: LiquidacionAnterior[],
  periodo: Periodo,
): Renglon[] {
  const mes = periodoAnterior(periodo);
  const primerDia = `${mes}-01`;
  const ultimoDia = fechaEnPeriodo(mes, 31);
  const renglones: Renglon[] = [];

  const ordenadas = [...deuda].sort((a, b) => a.periodo.localeCompare(b.periodo));
  for (const l of ordenadas) {
    const primerAtraso = sumarDias(l.fechaVencimiento, 1);
    let dias = 0;
    let monto = 0;
    // Los pagos solo bajan lo impago: si un dia quedo en cero, los siguientes tambien.
    for (
      let dia = primerAtraso > primerDia ? primerAtraso : primerDia;
      dia <= ultimoDia;
      dia = sumarDias(dia, 1)
    ) {
      const pagado = l.pagos
        .filter((p) => p.fecha.slice(0, 10) < dia)
        .reduce((suma, p) => suma + p.monto, 0);
      const impago = redondear(l.total - pagado);
      if (impago <= 0) break;
      dias++;
      monto += impago * tasa;
    }
    if (dias > 0) {
      renglones.push({
        tipo: "mora",
        descripcion: `Punitorio ${periodoLegible(l.periodo)}: ${dias} días de atraso (${tasaLegible(tasa)} diario)`,
        monto: redondear(monto),
      });
    }
  }
  return renglones;
}
