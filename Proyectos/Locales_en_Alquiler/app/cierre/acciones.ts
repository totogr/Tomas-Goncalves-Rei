"use server";

import { revalidatePath } from "next/cache";
import { avisar } from "@/lib/aviso";
import { redirect } from "next/navigation";
import { traerEntradaCierre } from "@/lib/db/consultas";
import { guardarLiquidaciones, guardarFacturacion, RecierreBloqueado } from "@/lib/db/comandos";
import { calcularCierre } from "@/lib/dominio/cierre";
import { nombrePeriodo } from "@/lib/formato";

/**
 * Carga lo que declaro un local con componente variable.
 * Es el unico dato del sistema que no controla el administrador: viene de afuera.
 */
export async function declararFacturacion(formData: FormData): Promise<void> {
  const contratoId = String(formData.get("contratoId") ?? "");
  const periodo = String(formData.get("periodo") ?? "");
  const monto = Number(formData.get("monto") ?? 0);

  if (!contratoId || !periodo || monto <= 0) return;

  await guardarFacturacion(contratoId, periodo, monto);
  await avisar("Se guardó la facturación declarada.");
  revalidatePath("/cierre");
}

export async function confirmarCierre(formData: FormData): Promise<void> {
  const periodo = String(formData.get("periodo") ?? "");
  if (!periodo) return;

  const resultado = calcularCierre(await traerEntradaCierre(periodo));
  // Sin un indice no se puede liquidar ese contrato: no se guarda nada a medias.
  if (resultado.indicesFaltantes.length > 0) redirect(`/cierre?periodo=${periodo}`);

  try {
    await guardarLiquidaciones(
      periodo,
      resultado.liquidaciones.map((l) => ({
        localId: l.localId,
        contratoId: l.contratoId,
        periodo: l.periodo,
        fechaVencimiento: l.fechaVencimiento,
        total: l.total,
        renglones: l.renglones,
      })),
    );
  } catch (e) {
    if (!(e instanceof RecierreBloqueado)) throw e;
    const cuales = e.codigos.join(", ");
    const tienen = e.codigos.length === 1 ? "tiene" : "tienen";
    const mensaje =
      `No se puede volver a cerrar ${nombrePeriodo(periodo)}: ${cuales} ya ${tienen} ` +
      "cobros y su contrato ya no entra en este mes.";
    redirect(`/cierre?periodo=${periodo}&error=${encodeURIComponent(mensaje)}`);
  }

  await avisar(`Se cerró ${nombrePeriodo(periodo)}: se emitieron las liquidaciones.`);
  revalidatePath("/cierre");
  revalidatePath("/cobranzas");
  redirect(`/cobranzas?periodo=${periodo}`);
}
