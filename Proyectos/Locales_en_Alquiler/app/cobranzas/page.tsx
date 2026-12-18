import Link from "next/link";
import { periodoDeLaPantalla } from "@/lib/periodo";
import { agruparPorPropietario, soloDe } from "@/lib/dominio/agrupar";
import { filtroPropietario } from "@/lib/filtro";
import { SelectorPeriodo } from "@/app/componentes/SelectorPeriodo";
import { Receipt } from "lucide-react";
import { hoy as hoyArgentina } from "@/lib/reloj";
import {
  traerContratos,
  traerDeudas,
  traerFirmaMensajes,
  traerLiquidaciones,
  traerLocales,
  traerLocatarios,
  traerMensajesMandados,
  traerPagosServicios,
  traerPropietarios,
  traerServicios,
} from "@/lib/db/consultas";
import {
  liquidacionDeServicios,
  serviciosDelMes,
  type ServicioDelMes,
} from "@/lib/dominio/servicios";
import { pesos, nombrePeriodo, fechaLegible } from "@/lib/formato";
import { FormularioCobro } from "./FormularioCobro";
import { ChipsServicios } from "./ChipsServicios";
import {
  Badge,
  BloquePropietario,
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  EncabezadoPagina,
  Metrica,
  Panel,
  Th,
  Vacio,
  BOTON_CHICO,
} from "@/app/componentes/ui";
import { CLAVE_MENSAJE, deudaAnterior, mensajeLiquidacion } from "@/lib/mensajes";
import { MandarMensaje } from "@/app/componentes/MandarMensaje";

export const dynamic = "force-dynamic";

const TONO_ESTADO = {
  pagada: "verde",
  parcial: "ambar",
  emitida: "gris",
  vencida: "rojo",
} as const;

export default async function CobranzasPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  const { periodo: periodoPedido } = await searchParams;
  const periodo = await periodoDeLaPantalla(periodoPedido);
  const hoy = hoyArgentina();
  const [todas, locales, propietarios, contratos, servicios, pagosServicios, locatarios, deudas, firma] =
    await Promise.all([
      traerLiquidaciones(periodo),
      traerLocales(),
      traerPropietarios(),
      traerContratos(),
      traerServicios(),
      traerPagosServicios(periodo),
      traerLocatarios(),
      traerDeudas(),
      traerFirmaMensajes(),
    ]);
  const propietarioDe = new Map(locales.map((l) => [l.id, l.propietarioId]));
  const duenioDe = (l: { localId: string }) => propietarioDe.get(l.localId);
  // Con un propietario elegido en el menu, todo (tambien las metricas) es suyo.
  const liquidaciones = soloDe(todas, duenioDe, await filtroPropietario(propietarios)).sort(
    (a, b) => a.codigoLocal.localeCompare(b.codigoLocal),
  );
  // El inquilino de cada contrato, para mandarle su liquidacion.
  const locatarioPorId = new Map(locatarios.map((t) => [t.id, t]));
  const inquilinoDe = new Map(contratos.map((c) => [c.id, locatarioPorId.get(c.locatarioId) ?? null]));
  const mandados = await traerMensajesMandados(
    liquidaciones.map((l) => CLAVE_MENSAJE.liquidacion(l.id)),
  );
  const bloques = agruparPorPropietario(liquidaciones, duenioDe, propietarios);
  const sumar = (ls: typeof liquidaciones, campo: "total" | "cobrado" | "saldo") =>
    ls.reduce((s, l) => s + l[campo], 0);

  /*
    Los servicios van en una sola fila por propiedad: la del contrato que
    estuvo mas dias en el mes. Si en el mes hubo dos inquilinos, el que entro
    el 19 no carga con la luz del que se fue.
  */
  const porLocal = new Map<string, typeof liquidaciones>();
  for (const l of liquidaciones) porLocal.set(l.localId, [...(porLocal.get(l.localId) ?? []), l]);
  const serviciosDeLiquidacion = new Map<string, ServicioDelMes[]>();
  for (const [localId, delLocal] of porLocal) {
    const lleva = delLocal.find(
      (l) => l.id === liquidacionDeServicios(delLocal, contratos, periodo),
    );
    if (!lleva) continue;
    const delMes = serviciosDelMes(
      servicios, pagosServicios, localId, periodo, lleva.fechaVencimiento, hoy,
    );
    if (delMes.length > 0) serviciosDeLiquidacion.set(lleva.id, delMes);
  }
  const hayServicios = serviciosDeLiquidacion.size > 0;
  const serviciosImpagos = [...serviciosDeLiquidacion.values()]
    .flat()
    .filter((s) => s.estado.tipo === "debe").length;

  const facturado = liquidaciones.reduce((s, l) => s + l.total, 0);
  const cobrado = liquidaciones.reduce((s, l) => s + l.cobrado, 0);
  const pendiente = liquidaciones.reduce((s, l) => s + l.saldo, 0);
  const impagas = liquidaciones.filter((l) => l.saldo > 0).length;
  const avance = facturado > 0 ? (cobrado / facturado) * 100 : 0;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Cobranzas"
        bajada={`Estado de cobro de ${nombrePeriodo(periodo)}. Lo que quede impago genera mora el mes que viene.`}
        acciones={<SelectorPeriodo periodo={periodo} />}
      />

      <div className={`grid gap-4 ${hayServicios ? "sm:grid-cols-5" : "sm:grid-cols-4"}`}>
        <Metrica etiqueta="Facturado" valor={pesos(facturado)} tono="acento" />
        <Metrica etiqueta="Cobrado" valor={pesos(cobrado)} tono="positivo" />
        <Metrica
          etiqueta="Pendiente"
          valor={pesos(pendiente)}
          tono={pendiente > 0 ? "peligro" : "positivo"}
        />
        <Metrica
          etiqueta="Propiedades impagas"
          valor={String(impagas)}
          tono={impagas > 0 ? "peligro" : "positivo"}
        />
        {hayServicios && (
          <Metrica
            etiqueta="Servicios impagos"
            valor={String(serviciosImpagos)}
            tono={serviciosImpagos > 0 ? "alerta" : "positivo"}
            nota="sin comprobante"
          />
        )}
      </div>

      {liquidaciones.length > 0 && (
        <Panel className="p-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-slate-700">
              Avance de la cobranza
            </span>
            <span className="text-sm font-semibold tabular-nums text-slate-900">
              {avance.toFixed(1)}%
            </span>
          </div>
          <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${avance}%` }}
            />
          </div>
        </Panel>
      )}

      {liquidaciones.length === 0 ? (
        <Vacio>
          No hay liquidaciones en {nombrePeriodo(periodo)}. Hay que cerrar el período
          primero, desde la pantalla de Cierre.
        </Vacio>
      ) : (
        <div className="space-y-6">
          {bloques.map((b) => (
            <BloquePropietario
              key={b.propietario.id}
              nombre={b.propietario.nombre}
              resumen={`Facturado ${pesos(sumar(b.items, "total"))} · Cobrado ${pesos(
                sumar(b.items, "cobrado"),
              )} · Pendiente ${pesos(sumar(b.items, "saldo"))}`}
            >
              <table className="w-full text-sm">
                <thead className="border-b border-slate-300 bg-slate-100">
                  <tr>
                    <Th>Propiedad</Th>
                    <Th>Vence</Th>
                    <Th>Estado</Th>
                    <Th alineado="derecha">Total</Th>
                    <Th alineado="derecha">Cobrado</Th>
                    <Th alineado="derecha">Saldo</Th>
                    <Th>Servicios</Th>
                    <Th>Registrar pago</Th>
                    <Th>Mensaje</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {b.items.map((l) => {
                    const debe = l.saldo > 0;
                    const inquilino = inquilinoDe.get(l.contratoId) ?? null;
                    return (
                      <tr
                        key={l.id}
                        className={debe ? "bg-amber-50/40" : "hover:bg-slate-50/70"}
                      >
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                            <Link
                              href={`/propiedades/${l.codigoLocal}`}
                              className="hover:text-blue-700 hover:underline"
                            >
                              {l.codigoLocal}
                            </Link>
                            <Link href={`/cobranzas/liquidacion/${l.id}`} className={BOTON_CHICO}>
                              <Receipt className="h-3.5 w-3.5" aria-hidden />
                              Liquidación y recibos
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                          {fechaLegible(l.fechaVencimiento)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <Badge
                              tono={
                                TONO_ESTADO[l.estado as keyof typeof TONO_ESTADO] ?? "gris"
                              }
                            >
                              {l.estado}
                            </Badge>
                            {l.vencida && <Badge tono="rojo">vencida</Badge>}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700">
                          {pesos(l.total)}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600">
                          {pesos(l.cobrado)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {debe ? (
                            <span className="font-semibold text-amber-700">
                              {pesos(l.saldo)}
                            </span>
                          ) : (
                            <span className="text-emerald-700">saldado</span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <ChipsServicios
                            servicios={serviciosDeLiquidacion.get(l.id) ?? []}
                            periodo={periodo}
                            hoy={hoy}
                          />
                        </td>
                        <td className="px-4 py-3">
                          {debe && (
                            <FormularioCobro liquidacionId={l.id} saldo={l.saldo} hoy={hoy} />
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {inquilino && (
                            <MandarMensaje
                              chico
                              clave={CLAVE_MENSAJE.liquidacion(l.id)}
                              mensaje={mensajeLiquidacion({
                                inquilino: inquilino.razonSocial,
                                liquidacion: l,
                                deudaAnterior: deudaAnterior({
                                  locatarioId: inquilino.id,
                                  periodo,
                                  deudas,
                                  contratos,
                                }),
                                firma,
                              })}
                              telefono={inquilino.telefono}
                              email={inquilino.email}
                              ultimo={mandados.get(CLAVE_MENSAJE.liquidacion(l.id)) ?? null}
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </BloquePropietario>
          ))}
        </div>
      )}

      {/*
        Cierre del circuito. Lo cobrado aca es exactamente lo que la rendicion
        le gira al dueno, asi que conviene poder pasar de una a la otra sin
        volver al menu: es el paso que sigue, no otra seccion.
      */}
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="text-sm text-slate-600">
          Lo que se cobra acá es la base de la rendición a cada propietario.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/cierre?periodo=${periodo}`} className={BOTON_SECUNDARIO}>
            ← Volver al cierre
          </Link>
          <Link href={`/rendicion?periodo=${periodo}`} className={BOTON_PRIMARIO}>
            Rendir {nombrePeriodo(periodo)} →
          </Link>
        </div>
      </Panel>
    </div>
  );
}
