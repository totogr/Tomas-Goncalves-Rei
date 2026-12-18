"use server";

import { revalidatePath } from "next/cache";
import { avisar } from "@/lib/aviso";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { MEDIOS_DE_PAGO, numeroRecibo, pesos } from "@/lib/formato";
import {
  desmarcarServicio,
  marcarServicioPagado,
  registrarPago,
  deshacerPerdon,
  perdonarMora,
} from "@/lib/db/comandos";
import { redirect } from "next/navigation";
import { traerDocumentos } from "@/lib/db/consultas";
import { renglonDePerdon } from "@/lib/dominio/liquidacion";

const MEDIOS = Object.keys(MEDIOS_DE_PAGO);

export async function cobrar(formData: FormData): Promise<void> {
  const liquidacionId = String(formData.get("liquidacionId") ?? "");
  const monto = Number(formData.get("monto") ?? 0);
  const hoy = hoyArgentina();
  const fecha = String(formData.get("fecha") ?? "") || hoy;
  const medioPedido = String(formData.get("medio") ?? "");
  const medio = MEDIOS.includes(medioPedido) ? medioPedido : "transferencia";

  if (!liquidacionId || monto <= 0) return;
  // Una fecha futura o mal formada falsearia los dias de atraso del historial.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha > hoy) return;

  const numero = await registrarPago(liquidacionId, monto, fecha, medio);
  revalidatePath("/inquilinos", "layout");
  await avisar(`Se registró el pago de ${pesos(monto)} · Recibo ${numeroRecibo(numero)}`);

  revalidatePath("/cobranzas");
  revalidatePath("/rendicion");
  revalidatePath("/propiedades", "layout");
  revalidatePath("/");
  revalidatePath("/avisos");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PERIODO = /^\d{4}-(0[1-9]|1[0-2])$/;

function revalidarServicios(): void {
  revalidatePath("/cobranzas");
  revalidatePath("/cobranzas/liquidacion/[id]", "page");
  revalidatePath("/cobranzas/recibo/[pagoId]", "page");
  revalidatePath("/avisos");
  revalidatePath("/");
}

export async function marcarServicio(formData: FormData): Promise<void> {
  const servicioId = String(formData.get("servicioId") ?? "");
  const periodo = String(formData.get("periodo") ?? "");
  const fecha = String(formData.get("fecha") ?? "");
  const hoy = hoyArgentina();

  if (!UUID.test(servicioId) || !PERIODO.test(periodo)) return;
  // Igual que un pago: una fecha futura o mal formada no se guarda.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha > hoy) return;

  await marcarServicioPagado(servicioId, periodo, fecha);
  await avisar("Se marcó el comprobante del servicio.");
  revalidarServicios();
}

export async function desmarcarServicioAccion(formData: FormData): Promise<void> {
  const servicioId = String(formData.get("servicioId") ?? "");
  const periodo = String(formData.get("periodo") ?? "");
  if (!UUID.test(servicioId) || !PERIODO.test(periodo)) return;

  await desmarcarServicio(servicioId, periodo);
  await avisar("Se desmarcó el comprobante del servicio.");
  revalidarServicios();
}

function aLaHoja(liquidacionId: string, error?: string): never {
  redirect(`/cobranzas/liquidacion/${liquidacionId}${error ? `?error=${encodeURIComponent(error)}` : ""}`);
}

function revalidarLiquidacion(): void {
  revalidatePath("/cobranzas", "layout");
  revalidatePath("/cierre");
  revalidatePath("/inquilinos", "layout");
  revalidatePath("/propiedades", "layout");
  revalidatePath("/avisos");
}

export async function perdonarMoraAccion(formData: FormData): Promise<void> {
  const liquidacionId = String(formData.get("liquidacionId") ?? "");
  const nota = String(formData.get("nota") ?? "").trim();
  if (!nota) aLaHoja(liquidacionId, "Poné por qué se perdona la mora.");

  const datos = await traerDocumentos(liquidacionId);
  if (!datos) aLaHoja(liquidacionId);
  const { liquidacion } = datos;
  if (liquidacion.renglones.some((r) => r.tipo === "mora_perdonada")) aLaHoja(liquidacionId);
  const renglon = renglonDePerdon(liquidacion.renglones, nota);
  if (!renglon) aLaHoja(liquidacionId, "Esta liquidación no tiene mora.");

  await perdonarMora(liquidacionId, liquidacion.contratoId, liquidacion.periodo, nota, renglon);
  await avisar("Se perdonó la mora.");
  revalidarLiquidacion();
  aLaHoja(liquidacionId);
}

export async function deshacerPerdonAccion(formData: FormData): Promise<void> {
  const liquidacionId = String(formData.get("liquidacionId") ?? "");
  const datos = await traerDocumentos(liquidacionId);
  if (!datos) aLaHoja(liquidacionId);

  await deshacerPerdon(liquidacionId, datos.liquidacion.contratoId, datos.liquidacion.periodo);
  await avisar("Se deshizo el perdón: la mora vuelve a cobrarse.");
  revalidarLiquidacion();
  aLaHoja(liquidacionId);
}
