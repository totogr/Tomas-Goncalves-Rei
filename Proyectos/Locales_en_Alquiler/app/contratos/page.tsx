import Link from "next/link";
import { periodoDeLaPantalla } from "@/lib/periodo";
import { SelectorPeriodo } from "@/app/componentes/SelectorPeriodo";
import { Landmark, Plus, Pencil, RefreshCw } from "lucide-react";
import {
  traerContratos,
  traerContratosConSalida,
  traerIndices,
  traerLocales,
  traerLocatarios,
  traerPropietarios,
} from "@/lib/db/consultas";
import { agruparPorPropietario, soloDe } from "@/lib/dominio/agrupar";
import { filtroPropietario } from "@/lib/filtro";
import { pesos, porcentaje, fechaLegible, nombrePeriodo, textoIndice } from "@/lib/formato";
import {
  ajustesAplicados,
  alquilerVigente,
  indiceDelAjuste,
  leTocaActualizar,
  proximaActualizacion,
} from "@/lib/dominio/actualizacion";
import { NOMBRE_INDICE } from "@/lib/dominio/indices";
import { diasVigentesEnPeriodo } from "@/lib/dominio/prorrateo";
import { diasDelPeriodo, periodoDeFecha } from "@/lib/dominio/periodos";
import {
  Badge,
  BloquePropietario,
  BOTON_PRIMARIO,
  EncabezadoPagina,
  Metrica,
  Panel,
  Th,
  Vacio,
  BOTON_CHICO,
  BOTON_CHICO_ALERTA,
} from "@/app/componentes/ui";
import { hoy as hoyArgentina } from "@/lib/reloj";
import {
  etiquetaTerminado,
  puedeRenovarse,
  renovadoHasta,
  yaTermino,
} from "@/lib/dominio/estadoContrato";
import { BajaContrato } from "./BajaContrato";
import { fueRenovado } from "@/lib/dominio/salida";

export const dynamic = "force-dynamic";

const NOMBRE_MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export default async function ContratosPage({
  searchParams,
}: {
  searchParams: Promise<{
    periodo?: string;
    alta?: string;
    baja?: string;
    error?: string;
    finalizados?: string;
    editado?: string;
  }>;
}) {
  /*
    El periodo por defecto es el mes actual, igual en todas las pantallas.

    Antes esta pantalla razonaba sobre la fecha real de la maquina y las otras
    sobre el periodo elegido, asi que "vigente hoy" y "lo que se liquido" podian
    ser meses distintos y no habia forma de seguir el hilo de un contrato hasta
    su liquidacion. Ahora las tres hablan del mismo mes.
  */
  const { periodo: periodoPedido, alta, baja, error, finalizados, editado } = await searchParams;
  const periodo = await periodoDeLaPantalla(periodoPedido);
  const hoy = hoyArgentina();
  const verFinalizados = finalizados === "1";

  const [todosContratos, locales, locatarios, indices, propietarios, conSalida] = await Promise.all([
    traerContratos(),
    traerLocales(),
    traerLocatarios(),
    traerIndices(),
    traerPropietarios(),
    traerContratosConSalida(),
  ]);

  const localPorId = new Map(locales.map((l) => [l.id, l]));
  const duenioDe = (c: { localId: string }) => localPorId.get(c.localId)?.propietarioId;
  // Con un propietario elegido en el menu, todo (tambien las metricas) es suyo.
  const contratos = soloDe(todosContratos, duenioDe, await filtroPropietario(propietarios));
  const locatarioPorId = new Map(locatarios.map((t) => [t.id, t]));

  /*
    Por defecto no se ven los contratos que terminaron antes de que empiece el
    mes elegido. Siguen en la base (el historial y el cierre los usan), pero en
    la lista solo estorban. Los que empiezan despues del mes si se ven: un
    contrato recien cargado no puede desaparecer de la lista.
  */
  const primerDia = `${periodo}-01`;
  const terminadosAntes = contratos.filter((c) => c.fechaFin < primerDia);
  const visibles = verFinalizados
    ? contratos
    : contratos.filter((c) => c.fechaFin >= primerDia);

  // Las metricas hablan del mes elegido, no de una columna guardada.
  const vigentes = contratos.filter((c) => diasVigentesEnPeriodo(c, periodo) > 0);
  // Solo cuentan los que efectivamente ajustan: un contrato sin actualizacion
  // tiene mes ancla igual, pero no ajusta nunca y no es un mes mas de ajuste.
  const mesesDeAjuste = new Set(
    vigentes
      .filter((c) => c.actualizacionPeriodicidadMeses > 0)
      .map((c) => c.actualizacionMesAncla),
  ).size;
  const ajustanEstePeriodo = vigentes.filter((c) =>
    leTocaActualizar(c, periodo),
  ).length;

  const ordenados = [...visibles].sort((a, b) =>
    (localPorId.get(a.localId)?.codigo ?? "").localeCompare(
      localPorId.get(b.localId)?.codigo ?? "",
    ),
  );
  const bloques = agruparPorPropietario(ordenados, duenioDe, propietarios);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Contratos"
        bajada={
          <>
            Plazos y condiciones de actualización, vistos desde{" "}
            <strong className="font-semibold text-slate-700">
              {nombrePeriodo(periodo)}
            </strong>
            . Cada contrato ajusta en su propio mes.
          </>
        }
        acciones={
          <div className="flex flex-wrap items-center gap-3">
            <SelectorPeriodo periodo={periodo} />
            <Link href={`/contratos/nuevo?periodo=${periodo}`} className={BOTON_PRIMARIO}>
              <Plus className="h-4 w-4" aria-hidden />
              Nuevo contrato
            </Link>
          </div>
        }
      />

      {alta && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Contrato de <strong className="font-semibold">{alta}</strong> cargado. Ya entra
          en el próximo cierre: no hay que hacer nada más.
        </div>
      )}

      {editado && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Contrato de <strong className="font-semibold">{editado}</strong> actualizado. Rige
          desde el próximo cierre.
        </div>
      )}

      {baja && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong className="font-semibold">{baja}</strong> dado de baja. El mes de la
          salida se liquida prorrateado por los días que estuvo vigente, y la propiedad
          queda disponible para un contrato nuevo.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <Metrica etiqueta="Contratos vigentes" valor={String(vigentes.length)} />
        <Metrica
          etiqueta="Ajustan este mes"
          valor={String(ajustanEstePeriodo)}
          tono={ajustanEstePeriodo > 0 ? "acento" : "neutro"}
          nota={`en ${nombrePeriodo(periodo)}`}
        />
        <Metrica
          etiqueta="Meses de ajuste distintos"
          valor={String(mesesDeAjuste)}
          nota="las subas no caen todas juntas"
        />
        <Metrica
          etiqueta="Con componente variable"
          valor={String(vigentes.filter((c) => c.tieneComponenteVariable).length)}
          nota="parte atada a la facturación"
        />
      </div>

      {terminadosAntes.length > 0 && (
        <div className="flex justify-end">
          <Link
            href={
              verFinalizados
                ? `/contratos?periodo=${periodo}`
                : `/contratos?periodo=${periodo}&finalizados=1`
            }
            className="text-sm font-medium text-slate-600 underline decoration-slate-300 underline-offset-2 hover:text-slate-900"
          >
            {verFinalizados
              ? "Ocultar finalizados"
              : `Ver finalizados (${terminadosAntes.length})`}
          </Link>
        </div>
      )}

      {bloques.length === 0 && <Vacio>No hay contratos para mostrar.</Vacio>}

      {bloques.map((b) => (
        <BloquePropietario
          key={b.propietario.id}
          nombre={b.propietario.nombre}
          resumen={`${b.items.length} ${b.items.length === 1 ? "contrato" : "contratos"}`}
        >
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Propiedad</Th>
                <Th>Inquilino</Th>
                <Th>Vigencia</Th>
                <Th>Condición de actualización</Th>
                <Th alineado="derecha">Alquiler</Th>
                <Th>Variable</Th>
                <Th>Acciones</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {b.items.map((c) => {
                const local = localPorId.get(c.localId);
                const locatario = locatarioPorId.get(c.locatarioId);
                const terminado = yaTermino(c, hoy);
                // Un contrato terminado no suma los ajustes que caerian despues de su fin.
                const ajustes = ajustesAplicados(c, periodo);
                const calculado = alquilerVigente(
                  c,
                  terminado && periodoDeFecha(c.fechaFin) < periodo ? periodoDeFecha(c.fechaFin) : periodo,
                  indices,
                );
                const vigente = calculado.monto;
                const subio = vigente !== null && vigente > c.alquilerBase;
                const ajustaAhora = leTocaActualizar(c, periodo);
                const proxima = proximaActualizacion(c, periodo, indices);
                const indiceAhora = ajustaAhora ? indiceDelAjuste(c, periodo) : null;
                const indiceProximo = proxima && !proxima.falta ? indiceDelAjuste(c, proxima.periodo) : null;
                const etiquetaFin = etiquetaTerminado(c, hoy);
                const renovado = renovadoHasta(c, contratos);

                // Dias que se liquidan en este periodo: 0 si el contrato no
                // estaba vigente, menos que el mes entero si entro o salio.
                const dias = diasVigentesEnPeriodo(c, periodo);
                const delMes = diasDelPeriodo(periodo);
                const parcial = dias > 0 && dias < delMes;

                return (
                  <tr
                    key={c.id}
                    className={
                      terminado ? "bg-slate-50/80 text-slate-600" : "transition hover:bg-slate-50"
                    }
                  >
                    <td className="px-4 py-3.5 align-top font-semibold text-slate-900">
                      {local?.codigo ?? "?"}
                      {etiquetaFin && (
                        <span className="mt-1 block text-[11px] font-normal text-slate-600">
                          {etiquetaFin}
                        </span>
                      )}
                      {renovado && (
                        <span className="mt-1 block text-[11px] font-normal text-emerald-700">
                          renovado · sigue hasta {fechaLegible(renovado)}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top text-slate-600">
                      {locatario?.razonSocial}
                    </td>

                    <td className="px-4 py-3.5 align-top text-slate-600">
                      <span className="whitespace-nowrap">{fechaLegible(c.fechaInicio)}</span>
                      <span className="mx-1.5 text-slate-500">→</span>
                      <span className="whitespace-nowrap">{fechaLegible(c.fechaFin)}</span>
                      {/*
                        El prorrateo del enunciado, dicho en la pantalla donde se
                        origina: si el contrato no cubre el mes entero, la
                        liquidacion no va a salir entera.
                      */}
                      {parcial && (
                        <span className="mt-1 block text-[11px] font-medium whitespace-nowrap text-amber-700">
                          {periodoDeFecha(c.fechaInicio) === periodo ? "entra" : "sale"} este
                          mes · se liquidan {dias} de {delMes} días
                        </span>
                      )}
                      {dias === 0 && (
                        <span className="mt-1 block text-[11px] whitespace-nowrap text-slate-500">
                          {periodoDeFecha(c.fechaInicio) > periodo
                            ? `empieza el ${fechaLegible(c.fechaInicio)}`
                            : `no vigente en ${nombrePeriodo(periodo)}`}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      {c.actualizacionPeriodicidadMeses === 0 ? (
                        <span className="text-slate-600">sin actualización</span>
                      ) : (
                        <>
                          <span className="text-slate-700">
                            {c.actualizacionTipo === "fijo"
                              ? porcentaje(c.actualizacionPorcentaje)
                              : NOMBRE_INDICE[c.actualizacionTipo]}{" "}
                            cada {c.actualizacionPeriodicidadMeses} meses
                          </span>
                          <span className="mt-0.5 block text-xs text-slate-600">
                            desde {NOMBRE_MESES[c.actualizacionMesAncla - 1]} ·{" "}
                            {ajustes} aplicad{ajustes === 1 ? "o" : "os"}
                          </span>
                          {/*
                            Enunciar "15% cada 6 meses" no dice cuando ni cuanto.
                            Esta linea lo aterriza en una fecha y un monto, que es
                            lo que se puede contrastar contra la liquidacion.
                          */}
                          {ajustaAhora ? (
                            <span className="mt-1 inline-flex items-center rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
                              ajusta este mes{indiceAhora && ` · por ${textoIndice(indiceAhora)}`}
                            </span>
                          ) : proxima ? (
                            <span className="mt-1 block text-[11px] text-slate-600">
                              próximo: {nombrePeriodo(proxima.periodo)} ·{" "}
                              {proxima.falta
                                ? `falta el ${NOMBRE_INDICE[proxima.falta.tipo]} de ${nombrePeriodo(proxima.falta.periodo)}`
                                : `${indiceProximo ? `por ${textoIndice(indiceProximo)} · ` : ""}${pesos(proxima.alquilerNuevo ?? 0)}`}
                            </span>
                          ) : (
                            !terminado && (
                              <span className="mt-1 block text-[11px] text-slate-500">
                                no vuelve a ajustar antes del fin
                              </span>
                            )
                          )}
                        </>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top text-right">
                      {calculado.falta ? (
                        <span className="text-xs text-red-700">
                          falta el {NOMBRE_INDICE[calculado.falta.tipo]} de{" "}
                          {nombrePeriodo(calculado.falta.periodo)}
                        </span>
                      ) : (
                        <span className="font-semibold text-slate-900">
                          {pesos(calculado.monto)}
                        </span>
                      )}
                      {subio && vigente !== null && (
                        <span className="mt-0.5 block text-xs text-slate-600">
                          base {pesos(c.alquilerBase)}{" "}
                          <span className="font-medium text-emerald-700">
                            +{porcentaje(vigente / c.alquilerBase - 1)}
                          </span>
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      {c.tieneComponenteVariable ? (
                        <Badge tono="celeste">
                          {porcentaje(c.porcentajeFacturacion)} facturación
                        </Badge>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col items-start gap-1.5">
                        {/* Editar y renovar, solo el icono: con el texto la fila se ensanchaba. */}
                        {(!terminado || puedeRenovarse(c, contratos, hoy)) && (
                          <div className="flex items-center gap-1.5">
                            {!terminado && (
                              <Link
                                href={`/contratos/${c.id}/editar?periodo=${periodo}`}
                                className={BOTON_CHICO}
                                aria-label={`Editar el contrato de ${local?.codigo ?? "la propiedad"}`}
                                title="Editar"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden />
                              </Link>
                            )}
                            {puedeRenovarse(c, contratos, hoy) && (
                              <Link
                                href={`/contratos/nuevo?renovar=${c.id}&periodo=${periodo}`}
                                className={BOTON_CHICO}
                                aria-label={`Renovar el contrato de ${local?.codigo ?? "la propiedad"}`}
                                title="Renovar"
                              >
                                <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                              </Link>
                            )}
                          </div>
                        )}
                        <BajaContrato
                          contrato={c}
                          codigoLocal={local?.codigo ?? "?"}
                          periodo={periodo}
                          hoy={hoy}
                        />
                        {terminado && (c.depositoMonto ?? 0) > 0 && !fueRenovado(c, contratos) && (
                          conSalida.has(c.id) ? (
                            <Link href={`/contratos/${c.id}/salida`} className={BOTON_CHICO}>
                              Salida
                            </Link>
                          ) : (
                            <Link href={`/contratos/${c.id}/salida`} className={BOTON_CHICO_ALERTA}>
                              <Landmark className="h-3.5 w-3.5" aria-hidden />
                              Liquidar salida
                            </Link>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </BloquePropietario>
      ))}

      {/*
        El paso siguiente del circuito. Sin esto, la pantalla es una lista de
        condiciones que no se ve donde terminan.
      */}
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="text-sm text-slate-600">
          Estas condiciones son las que arman cada liquidación del mes.
        </p>
        <Link href={`/cierre?periodo=${periodo}`} className={BOTON_PRIMARIO}>
          Ver el cierre de {nombrePeriodo(periodo)} →
        </Link>
      </Panel>
    </div>
  );
}
