import "server-only";
import {
  traerContratos,
  traerDeudas,
  traerLiquidacionDelContrato,
  traerLocales,
  traerLocatarios,
  traerRendicionesPagadas,
  traerSalida,
} from "@/lib/db/consultas";
import { motivoParaNoLiquidar } from "@/lib/dominio/salida";
import { periodoDeFecha } from "@/lib/dominio/periodos";
import { hoy as hoyArgentina } from "@/lib/reloj";

/** Todo lo de la salida de un contrato. null si el contrato no existe o es de otra cuenta. */
export async function datosDeSalida(contratoId: string) {
  const [contratos, locales, locatarios, deudas, salida, pagadas] = await Promise.all([
    traerContratos(),
    traerLocales(),
    traerLocatarios(),
    traerDeudas(),
    traerSalida(contratoId),
    traerRendicionesPagadas(),
  ]);
  const contrato = contratos.find((c) => c.id === contratoId);
  if (!contrato) return null;
  const local = locales.find((l) => l.id === contrato.localId) ?? null;
  const locatario = locatarios.find((t) => t.id === contrato.locatarioId) ?? null;
  const hoy = hoyArgentina();
  const ultimo = await traerLiquidacionDelContrato(contrato.id, periodoDeFecha(contrato.fechaFin));

  return {
    contrato,
    local,
    locatario,
    salida,
    pagadas,
    hoy,
    deudas: deudas
      .filter((d) => d.contratoId === contrato.id && d.saldo > 0)
      .map((d) => ({ liquidacionId: d.liquidacionId, periodo: d.periodo, saldo: d.saldo })),
    motivo: motivoParaNoLiquidar({
      contrato,
      contratos,
      hoy,
      ultimoMesCerrado: ultimo !== null,
      yaTieneSalida: salida !== null,
    }),
  };
}
