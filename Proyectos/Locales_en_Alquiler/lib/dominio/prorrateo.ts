import type {
  Contrato,
  CriterioProrrateoGastos,
  Gasto,
  Local,
  Periodo,
  Locatario,
} from "./tipos";
import { diasDelPeriodo } from "./periodos";

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

export function diasVigentesEnPeriodo(
  contrato: Contrato,
  periodo: Periodo,
): number {
  const ultimoDia = diasDelPeriodo(periodo);
  const primeroDelMes = `${periodo}-01`;
  const ultimoDelMes = `${periodo}-${String(ultimoDia).padStart(2, "0")}`;

  // Las fechas ISO se comparan bien como strings.
  const desde =
    contrato.fechaInicio > primeroDelMes ? contrato.fechaInicio : primeroDelMes;
  const hasta = contrato.fechaFin < ultimoDelMes ? contrato.fechaFin : ultimoDelMes;

  if (desde > hasta) return 0;

  const diaDesde = Number(desde.slice(8, 10));
  const diaHasta = Number(hasta.slice(8, 10));
  return diaHasta - diaDesde + 1;
}

export function factorProrrateo(contrato: Contrato, periodo: Periodo): number {
  return diasVigentesEnPeriodo(contrato, periodo) / diasDelPeriodo(periodo);
}

export function totalGastosDelPeriodo(
  gastos: Gasto[],
  periodo: Periodo,
): number {
  return gastos
    .filter((g) => g.periodo === periodo)
    .reduce((suma, g) => suma + g.monto, 0);
}

/**
 * Los gastos del periodo, sumados por grupo. Cada grupo es un edificio o una
 * galeria distinta: dos gastos con el mismo concepto en grupos distintos no
 * se mezclan. Un grupo sin gastos en el periodo no figura.
 */
export function totalGastosPorGrupo(
  gastos: Gasto[],
  periodo: Periodo,
): Map<string, number> {
  const totales = new Map<string, number>();
  for (const gasto of gastos) {
    if (gasto.periodo !== periodo) continue;
    totales.set(gasto.grupoId, redondear((totales.get(gasto.grupoId) ?? 0) + gasto.monto));
  }
  return totales;
}

export function parteDeGastos(
  local: Local,
  locales: Local[],
  totalGastos: number,
  criterio: CriterioProrrateoGastos,
): number {
  if (locales.length === 0) return 0;

  switch (criterio) {
    case "coeficiente":
      return redondear(totalGastos * local.coeficienteGastos);

    case "partes_iguales":
      return redondear(totalGastos / locales.length);

    case "superficie": {
      const superficieTotal = locales.reduce((s, l) => s + l.superficieM2, 0);
      if (superficieTotal === 0) return 0;
      return redondear(totalGastos * (local.superficieM2 / superficieTotal));
    }
  }
}

export type RepartoDePropiedad = {
  localId: string;
  codigoLocal: string;
  /** Su parte del total del grupo, sin prorratear: 0.22 = 22%. */
  fraccion: number;
  /** Lo que le toca del total del grupo. */
  parte: number;
  /** null si estuvo vacia todo el mes. */
  inquilino: string | null;
  diasOcupada: number;
  diasDelMes: number;
  /** Lo que va en la liquidacion de sus inquilinos: la parte por los dias ocupada. */
  delInquilino: number;
  /** El resto: lo paga el dueño, y se descuenta de su rendicion. */
  delDuenio: number;
};

/*
  Como se reparte un gasto comun entre las propiedades de un grupo, con quien
  paga cada parte. Usa las mismas cuentas que el cierre (parteDeGastos y
  factorProrrateo), asi que los montos coinciden con las liquidaciones. Lo que
  no paga ningun inquilino no se le cobra a nadie: el dueño paga todos los
  gastos del grupo en su rendicion y recibe lo que pagaron los inquilinos.
*/
export function repartoDeGastos(entrada: {
  periodo: Periodo;
  criterio: CriterioProrrateoGastos;
  locales: Local[];
  contratos: Contrato[];
  locatarios: Locatario[];
  total: number;
}): RepartoDePropiedad[] {
  const { periodo, criterio, locales, contratos, total } = entrada;
  const delMes = diasDelPeriodo(periodo);
  const nombreDe = new Map(entrada.locatarios.map((t) => [t.id, t.razonSocial]));

  return [...locales]
    .sort((a, b) => a.codigo.localeCompare(b.codigo))
    .map((local) => {
      const parte = parteDeGastos(local, locales, total, criterio);
      const suyos = contratos
        .filter((c) => c.localId === local.id && diasVigentesEnPeriodo(c, periodo) > 0)
        .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));
      const dias = Math.min(
        delMes,
        suyos.reduce((s, c) => s + diasVigentesEnPeriodo(c, periodo), 0),
      );
      const delInquilino = redondear(
        suyos.reduce((s, c) => s + redondear(parte * factorProrrateo(c, periodo)), 0),
      );
      return {
        localId: local.id,
        codigoLocal: local.codigo,
        fraccion: total > 0 ? parte / total : 0,
        parte,
        inquilino:
          suyos.length > 0 ? suyos.map((c) => nombreDe.get(c.locatarioId) ?? "?").join(" / ") : null,
        diasOcupada: dias,
        diasDelMes: delMes,
        delInquilino,
        delDuenio: redondear(parte - delInquilino),
      };
    });
}
