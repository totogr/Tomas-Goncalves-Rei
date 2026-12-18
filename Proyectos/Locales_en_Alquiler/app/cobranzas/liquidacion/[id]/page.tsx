import Link from "next/link";
import { notFound } from "next/navigation";
import { Receipt, HandHeart, Undo2 } from "lucide-react";
import { numeroRecibo, pesos } from "@/lib/formato";
import { BOTON_SECUNDARIO, EncabezadoPagina, Panel, BOTON_CHICO, CAMPO } from "@/app/componentes/ui";
import { datosDeLaHoja } from "../../documentos/datos";
import { HojaEnPantalla } from "../../documentos/EnPantalla";
import { Impresion } from "../../documentos/Impresion";
import { deshacerPerdonAccion, perdonarMoraAccion } from "../../acciones";
import { traerContratos, traerDeudas, traerFirmaMensajes, traerMensajesMandados } from "@/lib/db/consultas";
import { CLAVE_MENSAJE, deudaAnterior, mensajeLiquidacion } from "@/lib/mensajes";
import { MandarMensaje } from "@/app/componentes/MandarMensaje";

export const dynamic = "force-dynamic";

export default async function LiquidacionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const datos = await datosDeLaHoja(id);
  if (!datos) notFound();
  const { hoja } = datos;
  const { renglones } = hoja;
  const clave = CLAVE_MENSAJE.liquidacion(id);
  const [contratos, deudas, firma, mandados] = await Promise.all([
    traerContratos(),
    traerDeudas(),
    traerFirmaMensajes(),
    traerMensajesMandados([clave]),
  ]);
  const inquilino = datos.locatario;

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <EncabezadoPagina
          titulo={`Liquidación de ${hoja.codigoLocal}`}
          bajada="Lo que tiene que pagar el inquilino este mes. Cada pago tiene su recibo."
          acciones={
            <Link href={`/cobranzas?periodo=${hoja.periodo}`} className={BOTON_SECUNDARIO}>
              ← Cobranzas
            </Link>
          }
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 print:hidden">
          {error}
        </div>
      )}

      {inquilino && (
        <Panel className="flex flex-wrap items-center justify-between gap-4 p-5 print:hidden">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold text-slate-900">Mandársela a {inquilino.razonSocial}</h2>
            <p className="mt-1 text-sm text-slate-600">
              Se abre WhatsApp o el mail con el mensaje escrito. El PDF se adjunta a mano: bajalo con
              <em> Descargar PDF</em>.
            </p>
          </div>
          <MandarMensaje
            clave={clave}
            mensaje={mensajeLiquidacion({
              inquilino: inquilino.razonSocial,
              liquidacion: hoja,
              deudaAnterior: deudaAnterior({
                locatarioId: inquilino.id,
                periodo: hoja.periodo,
                deudas,
                contratos,
              }),
              firma,
            })}
            telefono={inquilino.telefono}
            email={inquilino.email}
            ultimo={mandados.get(clave) ?? null}
          />
        </Panel>
      )}

      {hoja.recibos.length > 0 && (
        <Panel className="p-5 print:hidden">
          <h2 className="text-sm font-semibold text-slate-900">Recibos</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {hoja.recibos.map((p) => (
              <li key={p.id}>
                <Link href={`/cobranzas/recibo/${p.id}`} className={BOTON_SECUNDARIO}>
                  <Receipt className="h-4 w-4" aria-hidden />
                  Recibo {numeroRecibo(p.numero)} · {pesos(p.monto)}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {renglones.some((r) => r.tipo === "mora_perdonada") ? (
        <form action={deshacerPerdonAccion} className="print:hidden">
          <input type="hidden" name="liquidacionId" value={id} />
          <button className={BOTON_CHICO}>
            <Undo2 className="h-3.5 w-3.5" aria-hidden />
            Deshacer el perdón de la mora
          </button>
        </form>
      ) : (
        renglones.some((r) => r.tipo === "mora") && (
          <details className="group print:hidden">
            <summary className={`${BOTON_CHICO} cursor-pointer list-none`}>
              <HandHeart className="h-3.5 w-3.5" aria-hidden />
              Perdonar la mora
            </summary>
            <form action={perdonarMoraAccion} className="mt-3 flex flex-wrap items-end gap-3">
              <input type="hidden" name="liquidacionId" value={id} />
              <label className="text-sm">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Por qué</span>
                <input name="nota" required maxLength={120} placeholder="Pagó tarde por un feriado" className={`${CAMPO} w-72`} />
              </label>
              <button className={BOTON_CHICO}>Confirmar</button>
              <p className="w-full text-xs text-slate-600">
                Se descuenta toda la mora de este mes. El recibo y la hoja lo muestran, y se puede deshacer.
              </p>
            </form>
          </details>
        )
      )}

      <Impresion pdf={`/cobranzas/liquidacion/${id}/pdf`}>
        <HojaEnPantalla datos={datos} />
      </Impresion>
    </div>
  );
}
