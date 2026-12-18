import Link from "next/link";
import { notFound } from "next/navigation";
import { Receipt, Undo2 } from "lucide-react";
import { fechaLegible, medioDePago, numeroRecibo, pesos } from "@/lib/formato";
import { BOTON_CHICO, BOTON_CHICO_ALERTA, BOTON_SECUNDARIO, EncabezadoPagina, Panel } from "@/app/componentes/ui";
import { datosDeSalida } from "./datos";
import { deshacerSalidaAccion } from "./acciones";
import { FormularioSalida } from "./FormularioSalida";
import { BotonImprimir } from "./BotonImprimir";

export const dynamic = "force-dynamic";

export default async function SalidaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const datos = await datosDeSalida(id);
  if (!datos) notFound();
  const { contrato, local, locatario, salida } = datos;
  const codigo = local?.codigo ?? "?";
  // Los daños que el deposito no cubrio: sin esta linea la cuenta no cierra.
  const sinCubrir = salida
    ? Math.round((salida.descuentos.reduce((s, d) => s + d.monto, 0) - salida.retenido) * 100) / 100
    : 0;

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <EncabezadoPagina
          titulo={`Salida de ${codigo} · ${locatario?.razonSocial ?? "inquilino"}`}
          bajada={`Liquidación del depósito en garantía (${pesos(contrato.depositoMonto ?? 0)}). Primero cubre lo que debe; lo retenido por daños va al dueño.`}
          acciones={
            <Link href="/contratos" className={BOTON_SECUNDARIO}>
              ← Contratos
            </Link>
          }
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 print:hidden">{error}</div>
      )}

      {salida ? (
        <>
          <Panel className="space-y-2 p-6 text-sm">
            <h2 className="text-base font-semibold text-slate-900">
              Liquidación de salida · {codigo} · {fechaLegible(salida.fecha)}
            </h2>
            <p>Inquilino: {locatario?.razonSocial}</p>
            <p className="flex justify-between"><span>Depósito</span><span className="tabular-nums">{pesos(salida.deposito)}</span></p>
            {salida.deudaCubierta > 0 && (
              <p className="flex justify-between"><span>Cubre la deuda pendiente</span><span className="tabular-nums">{pesos(-salida.deudaCubierta)}</span></p>
            )}
            {salida.descuentos.map((d, i) => (
              <p key={i} className="flex justify-between"><span>Daños · {d.concepto}</span><span className="tabular-nums">{pesos(-d.monto)}</span></p>
            ))}
            {sinCubrir > 0 && (
              <p className="flex justify-between text-amber-800">
                <span>No alcanzó para los daños: se arregla con el inquilino fuera del sistema</span>
                <span className="tabular-nums">{pesos(sinCubrir)}</span>
              </p>
            )}
            <p className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
              <span>Devuelto el {fechaLegible(salida.fecha)} ({medioDePago(salida.medioDevolucion).toLowerCase()})</span>
              <span className="tabular-nums">{pesos(salida.devuelto)}</span>
            </p>
          </Panel>

          <div className="flex flex-wrap gap-2 print:hidden">
            {salida.pagos.map((p) => (
              <Link key={p.id} href={`/cobranzas/recibo/${p.id}`} className={BOTON_CHICO}>
                <Receipt className="h-3.5 w-3.5" aria-hidden />
                Recibo {numeroRecibo(p.numero)} · {pesos(p.monto)}
              </Link>
            ))}
            <BotonImprimir />
            <form action={deshacerSalidaAccion}>
              <input type="hidden" name="contratoId" value={contrato.id} />
              <button className={BOTON_CHICO_ALERTA}>
                <Undo2 className="h-3.5 w-3.5" aria-hidden />
                Deshacer
              </button>
            </form>
          </div>
        </>
      ) : datos.motivo ? (
        <Panel className="p-5 text-sm text-slate-700">{datos.motivo}</Panel>
      ) : (
        <FormularioSalida
          contratoId={contrato.id}
          deposito={contrato.depositoMonto ?? 0}
          deudas={datos.deudas}
          fechaMinima={contrato.fechaFin}
          hoy={datos.hoy}
        />
      )}
    </div>
  );
}
