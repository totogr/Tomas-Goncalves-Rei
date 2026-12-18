"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { avisar } from "@/lib/aviso";
import { borrarRendicionPagada, guardarRendicionPagada, marcarPagosRendidos } from "@/lib/db/comandos";
import { sePuedeDeshacer } from "@/lib/dominio/rendicion";
import { MEDIOS_DE_PAGO, nombrePeriodo } from "@/lib/formato";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { datosDeRendiciones } from "./datos";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function texto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? "").trim();
}

function volver(periodo: string, propietarioId: string, error?: string): never {
  const extra = error ? `&error=${encodeURIComponent(error)}` : "";
  redirect(`/rendicion?periodo=${periodo}&propietario=${propietarioId}${extra}`);
}

function revalidar(): void {
  revalidatePath("/rendicion");
  revalidatePath("/gastos");
}

export async function marcarRendicionPagada(formData: FormData): Promise<void> {
  const periodo = texto(formData, "periodo");
  const propietarioId = texto(formData, "propietarioId");
  const pagadaEl = texto(formData, "fecha") || hoyArgentina();
  const medio = texto(formData, "medio");
  if (!FECHA.test(pagadaEl) || pagadaEl > hoyArgentina()) volver(periodo, propietarioId, "La fecha no es válida.");
  if (!Object.keys(MEDIOS_DE_PAGO).includes(medio)) volver(periodo, propietarioId, "Elegí cómo se le pagó.");

  const datos = await datosDeRendiciones(periodo);
  if (datos.pagadas.some((r) => r.propietarioId === propietarioId)) volver(periodo, propietarioId);
  const r = datos.rendiciones.find((x) => x.propietarioId === propietarioId);
  if (!r || !datos.cerrado) volver(periodo, propietarioId, "Este mes todavía no se cerró.");

  const id = await guardarRendicionPagada(r, pagadaEl, medio);
  await marcarPagosRendidos(r.pagoIds, id);
  await avisar(`Se marcó como pagada la rendición de ${nombrePeriodo(periodo)}.`);
  revalidar();
  volver(periodo, propietarioId);
}

export async function deshacerRendicion(formData: FormData): Promise<void> {
  const periodo = texto(formData, "periodo");
  const propietarioId = texto(formData, "propietarioId");

  const datos = await datosDeRendiciones(periodo);
  const r = datos.pagadas.find((x) => x.propietarioId === propietarioId);
  if (!r) volver(periodo, propietarioId);
  if (!sePuedeDeshacer(r, datos.todasLasPagadas)) {
    volver(periodo, propietarioId, "Primero deshacé la rendición pagada del mes siguiente.");
  }

  await borrarRendicionPagada(r.id);
  await avisar(`Se deshizo la rendición de ${nombrePeriodo(periodo)}: sus cobros vuelven a estar sin rendir.`);
  revalidar();
  volver(periodo, propietarioId);
}
