import Link from "next/link";
import { notFound } from "next/navigation";
import { numeroRecibo } from "@/lib/formato";
import { BOTON_SECUNDARIO, EncabezadoPagina, Panel } from "@/app/componentes/ui";
import { datosDelRecibo } from "../../documentos/datos";
import { ReciboEnPantalla } from "../../documentos/EnPantalla";
import { Impresion } from "../../documentos/Impresion";
import { traerFirmaMensajes, traerMensajesMandados } from "@/lib/db/consultas";
import { CLAVE_MENSAJE, mensajeRecibo } from "@/lib/mensajes";
import { MandarMensaje } from "@/app/componentes/MandarMensaje";

export const dynamic = "force-dynamic";

export default async function ReciboPage({ params }: { params: Promise<{ pagoId: string }> }) {
  const { pagoId } = await params;
  const datos = await datosDelRecibo(pagoId);
  if (!datos) notFound();
  const clave = CLAVE_MENSAJE.recibo(pagoId);
  const [firma, mandados] = await Promise.all([traerFirmaMensajes(), traerMensajesMandados([clave])]);
  const inquilino = datos.locatario;

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <EncabezadoPagina
          titulo={`Recibo ${numeroRecibo(datos.recibo.numero)}`}
          bajada="Para entregar al inquilino, al propietario y a la administración."
          acciones={
            <Link href={`/cobranzas/liquidacion/${datos.liquidacionId}`} className={BOTON_SECUNDARIO}>
              ← Liquidación
            </Link>
          }
        />
      </div>
      {inquilino && (
        <Panel className="flex flex-wrap items-center justify-between gap-4 p-5 print:hidden">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold text-slate-900">Mandárselo a {inquilino.razonSocial}</h2>
            <p className="mt-1 text-sm text-slate-600">
              Se abre WhatsApp o el mail con el mensaje escrito. El PDF se adjunta a mano: bajalo con
              <em> Descargar PDF</em>.
            </p>
          </div>
          <MandarMensaje
            clave={clave}
            mensaje={mensajeRecibo({ inquilino: inquilino.razonSocial, recibo: datos.recibo, firma })}
            telefono={inquilino.telefono}
            email={inquilino.email}
            ultimo={mandados.get(clave) ?? null}
          />
        </Panel>
      )}
      <Impresion pdf={`/cobranzas/recibo/${pagoId}/pdf`}>
        <ReciboEnPantalla datos={datos} />
      </Impresion>
    </div>
  );
}
