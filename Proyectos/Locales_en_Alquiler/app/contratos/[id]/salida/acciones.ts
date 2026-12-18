"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { avisar } from "@/lib/aviso";
import { deshacerSalida, registrarSalida } from "@/lib/db/comandos";
import { liquidacionDeSalida } from "@/lib/dominio/salida";
import { gastosCerrados } from "@/lib/dominio/rendicion";
import { periodoDeFecha } from "@/lib/dominio/periodos";
import { MEDIOS_DE_PAGO, nombrePeriodo, pesos } from "@/lib/formato";
import { datosDeSalida } from "./datos";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function volver(contratoId: string, error?: string): never {
  redirect(`/contratos/${contratoId}/salida${error ? `?error=${encodeURIComponent(error)}` : ""}`);
}

/** Los descuentos del formulario: filas con concepto y monto; las vacias no cuentan. */
function leerDescuentos(formData: FormData): { concepto: string; monto: number }[] | null {
  const conceptos = formData.getAll("concepto").map((v) => String(v).trim());
  const montos = formData.getAll("montoDescuento").map((v) => Number(String(v)));
  const filas = conceptos.map((concepto, i) => ({ concepto, monto: montos[i] ?? NaN }));
  const cargadas = filas.filter((f) => f.concepto || f.monto);
  if (cargadas.some((f) => !f.concepto || !(f.monto > 0))) return null;
  return cargadas;
}

export async function registrarSalidaAccion(formData: FormData): Promise<void> {
  const contratoId = String(formData.get("contratoId") ?? "");
  const fecha = String(formData.get("fecha") ?? "");
  const medio = String(formData.get("medio") ?? "");

  const datos = await datosDeSalida(contratoId);
  if (!datos) volver(contratoId, "No se encontró el contrato.");
  if (datos.motivo) volver(contratoId, datos.motivo);
  if (!FECHA.test(fecha) || fecha < datos.contrato.fechaFin || fecha > datos.hoy) {
    volver(contratoId, "La fecha tiene que ser desde el fin del contrato hasta hoy.");
  }
  if (!Object.keys(MEDIOS_DE_PAGO).includes(medio)) volver(contratoId, "Elegí cómo se devuelve.");
  const descuentos = leerDescuentos(formData);
  if (!descuentos) volver(contratoId, "Cada descuento lleva qué es y cuánto.");

  // Lo retenido entra en la rendicion de ese mes: no puede estar pagada.
  const periodo = periodoDeFecha(fecha);
  if (datos.local && gastosCerrados(datos.local.propietarioId, periodo, datos.pagadas)) {
    volver(contratoId, `La rendición de ${nombrePeriodo(periodo)} ya está pagada: poné una fecha del mes que viene.`);
  }

  const cuenta = liquidacionDeSalida({ deposito: datos.contrato.depositoMonto ?? 0, deudas: datos.deudas, descuentos });
  await registrarSalida({ contratoId, fecha, cuenta, descuentos, medioDevolucion: medio });
  await avisar(`Se liquidó la salida: hay que devolver ${pesos(cuenta.aDevolver)}.`);
  revalidatePath("/", "layout");
  volver(contratoId);
}

export async function deshacerSalidaAccion(formData: FormData): Promise<void> {
  const contratoId = String(formData.get("contratoId") ?? "");
  const datos = await datosDeSalida(contratoId);
  if (!datos?.salida) volver(contratoId);
  const { salida } = datos;

  const rendida = salida.pagos.some((p) => p.rendicionId !== null);
  const pagada =
    datos.local !== null && gastosCerrados(datos.local.propietarioId, periodoDeFecha(salida.fecha), datos.pagadas);
  if (rendida || pagada) volver(contratoId, "Ya se le rindió al dueño: deshacé antes esa rendición.");

  await deshacerSalida(salida.id, [...new Set(salida.pagos.map((p) => p.liquidacionId))]);
  await avisar("Se deshizo la salida: la deuda y el depósito vuelven como estaban.");
  revalidatePath("/", "layout");
  volver(contratoId);
}
