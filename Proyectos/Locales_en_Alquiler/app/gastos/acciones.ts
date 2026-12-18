"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { avisar } from "@/lib/aviso";
import { guardarGasto, borrarGasto } from "@/lib/db/comandos";
import { traerGasto, traerGrupos, traerPropietarios, traerRendicionesPagadas } from "@/lib/db/consultas";
import { gastosCerrados } from "@/lib/dominio/rendicion";
import { nombrePeriodo } from "@/lib/formato";

/** El motivo si los gastos de ese grupo y mes ya se le rindieron al dueño; si no, null. */
async function motivoCerrado(grupoId: string, periodo: string): Promise<string | null> {
  const [grupos, propietarios, pagadas] = await Promise.all([
    traerGrupos(),
    traerPropietarios(),
    traerRendicionesPagadas(),
  ]);
  const grupo = grupos.find((g) => g.id === grupoId);
  if (!grupo || !gastosCerrados(grupo.propietarioId, periodo, pagadas)) return null;
  const duenio = propietarios.find((p) => p.id === grupo.propietarioId)?.nombre ?? "su dueño";
  return `La rendición de ${nombrePeriodo(periodo)} a ${duenio} ya está pagada: deshacela para cambiar sus gastos.`;
}

function volver(grupoId: string, periodo: string, error: string): never {
  redirect(`/gastos?grupo=${grupoId}&periodo=${periodo}&error=${encodeURIComponent(error)}`);
}

export async function agregarGasto(formData: FormData): Promise<void> {
  const grupoId = String(formData.get("grupoId") ?? "");
  const periodo = String(formData.get("periodo") ?? "");
  const concepto = String(formData.get("concepto") ?? "");
  const monto = Number(formData.get("monto") ?? 0);
  const proveedor = String(formData.get("proveedor") ?? "");

  if (!grupoId || !periodo || !concepto || monto <= 0) return;
  const cerrado = await motivoCerrado(grupoId, periodo);
  if (cerrado) volver(grupoId, periodo, cerrado);

  await guardarGasto(grupoId, periodo, concepto, monto, proveedor);
  await avisar(`Se agregó ${concepto}.`);
  revalidatePath("/gastos");
}

export async function eliminarGasto(formData: FormData): Promise<void> {
  const gasto = await traerGasto(String(formData.get("id") ?? ""));
  if (!gasto) return;
  const cerrado = await motivoCerrado(gasto.grupoId, gasto.periodo);
  if (cerrado) volver(gasto.grupoId, gasto.periodo, cerrado);

  await borrarGasto(gasto.id);
  await avisar("Se borró el gasto.");
  revalidatePath("/gastos");
}
