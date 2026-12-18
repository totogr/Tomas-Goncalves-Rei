import Link from "next/link";
import { periodoDeLaPantalla } from "@/lib/periodo";
import { SelectorPeriodo } from "@/app/componentes/SelectorPeriodo";
import { filtroPropietario } from "@/lib/filtro";
import { rigeSoloAlquiler, sePuedeDeshacer, type RendicionPagada } from "@/lib/dominio/rendicion";
import type { Rendicion } from "@/lib/dominio/tipos";
import {
  fechaLegible,
  medioDePago,
  MEDIOS_DE_PAGO,
  nombrePeriodo,
  pesos,
  porcentaje,
} from "@/lib/formato";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { CircleCheck, Undo2, Download } from "lucide-react";
import { datosDeRendiciones } from "./datos";
import { deshacerRendicion, marcarRendicionPagada } from "./acciones";
import {
  Badge,
  BOTON_CHICO_ALERTA,
  CAMPO,
  ETIQUETA,
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  EncabezadoPagina,
  Panel,
  Th,
  Vacio,
  FILA_CON_LINK,
  LINK_DE_FILA,
} from "@/app/componentes/ui";
import { traerFirmaMensajes, traerMensajesMandados } from "@/lib/db/consultas";
import { CLAVE_MENSAJE, mensajeRendicion } from "@/lib/mensajes";
import { MandarMensaje } from "@/app/componentes/MandarMensaje";

export const dynamic = "force-dynamic";

/*
  Una rendicion por propietario. Sin propietario elegido se ven todas juntas,
  con una fila de totales: el cobrado total tiene que dar lo mismo que en
  cobranzas, porque cada propiedad es de un solo dueno.
*/
export default async function RendicionPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; propietario?: string; error?: string }>;
}) {
  const { periodo: periodoPedido, propietario: propietarioId, error } = await searchParams;
  const periodo = await periodoDeLaPantalla(periodoPedido);
  const hoy = hoyArgentina();

  const datos = await datosDeRendiciones(periodo);
  const { entrada, propietarios, rendiciones } = datos;

  /*
    Sin liquidaciones el mes no se cerro: no hay nada cobrado, y restar los
    gastos ya cargados daria un neto negativo que no significa nada.
  */
  if (!datos.cerrado) {
    return (
      <div className="space-y-6">
        <EncabezadoPagina
          titulo="Rendición a los propietarios"
          bajada={`Cuentas de ${nombrePeriodo(periodo)}.`}
          acciones={<SelectorPeriodo periodo={periodo} />}
        />
        <Vacio>
          El mes de {nombrePeriodo(periodo)} todavía no se cerró: no hay nada cobrado para
          rendir.
          <br />
          <Link href={`/cierre?periodo=${periodo}`} className={`${BOTON_PRIMARIO} mt-3`}>
            Ir a cierre
          </Link>
        </Vacio>
      </div>
    );
  }

  const pagadaDe = (id: string) => datos.pagadas.find((r) => r.propietarioId === id);
  // Una rendicion pagada se muestra con sus numeros congelados.
  const numerosDe = (r: Rendicion): Rendicion | RendicionPagada => pagadaDe(r.propietarioId) ?? r;
  const avisoError = error && (
    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
      {error}
    </div>
  );

  const propietarioPorId = new Map(propietarios.map((p) => [p.id, p]));
  const tieneGrupos = (id: string) => entrada.grupos.some((g) => g.propietarioId === id);
  const base = entrada.parametros.baseComision;
  const sobre = rigeSoloAlquiler(periodo, entrada.parametros) ? `el alquiler ${base}` : `lo ${base}`;

  // Con un propietario elegido en el menu, se abre directo la suya.
  const filtro = await filtroPropietario(propietarios);
  const elegida = rendiciones.find((r) => r.propietarioId === (propietarioId ?? filtro));

  if (!elegida) {
    const total = (
      campo: "totalCobrado" | "cobradoMesesAnteriores" | "totalGastos" | "comision" | "netoAlDuenio",
    ) => rendiciones.reduce((s, r) => s + numerosDe(r)[campo], 0);

    return (
      <div className="space-y-6">
        <EncabezadoPagina
          titulo="Rendición a los propietarios"
          bajada={`Cuentas de ${nombrePeriodo(periodo)}, una por propietario: lo que se cobró de sus propiedades, sus gastos comunes y su comisión.`}
          acciones={
            <div className="flex flex-wrap items-end gap-3">
              <SelectorPeriodo periodo={periodo} />
              <a href={`/rendicion/pdf?periodo=${periodo}`} download className={BOTON_SECUNDARIO}>
                <Download className="h-4 w-4" aria-hidden />
                Descargar todas en PDF
              </a>
            </div>
          }
        />
        {avisoError}

        <Panel className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Propietario</Th>
                <Th alineado="derecha">Cobrado</Th>
                <Th alineado="derecha">Gastos comunes</Th>
                <Th alineado="derecha">Comisión</Th>
                <Th alineado="derecha">Neto a girar</Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rendiciones.map((r) => {
                const p = propietarioPorId.get(r.propietarioId);
                const pagada = pagadaDe(r.propietarioId);
                const n = numerosDe(r);
                return (
                  <tr key={r.propietarioId} className={FILA_CON_LINK}>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      <Link
                        href={`/rendicion?periodo=${periodo}&propietario=${r.propietarioId}`}
                        className={LINK_DE_FILA}
                      >
                        {p?.nombre ?? "?"}
                      </Link>
                      {r.deudores.length > 0 && (
                        <span className="mt-0.5 block text-[11px] font-normal text-red-700">
                          le deben {r.deudores.length}{" "}
                          {r.deudores.length === 1 ? "propiedad" : "propiedades"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">
                      {pesos(n.totalCobrado + n.cobradoMesesAnteriores)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">
                      {tieneGrupos(r.propietarioId) ? (
                        pesos(-n.totalGastos)
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">
                      {pesos(-n.comision)}
                      <span className="mt-0.5 block text-[11px] text-slate-600">
                        {porcentaje(p?.comisionPorcentaje ?? 0)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                      {pesos(n.netoAlDuenio)}
                    </td>
                    <td className="px-4 py-3.5">
                      {pagada ? (
                        <Badge tono="verde">pagada el {fechaLegible(pagada.pagadaEl)}</Badge>
                      ) : (
                        <Badge tono="gris">sin pagar</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t-2 border-slate-200 bg-slate-50">
              <tr>
                <td className="px-4 py-3.5 font-medium text-slate-700">Total</td>
                <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                  {pesos(total("totalCobrado") + total("cobradoMesesAnteriores"))}
                </td>
                <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                  {pesos(-total("totalGastos"))}
                </td>
                <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                  {pesos(-total("comision"))}
                </td>
                <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                  {pesos(total("netoAlDuenio"))}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </Panel>

        <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="text-sm text-slate-600">
            El cobrado total es el mismo que el de cobranzas de {nombrePeriodo(periodo)}:
            cada propiedad es de un solo propietario.
          </p>
          <Link href={`/cobranzas?periodo=${periodo}`} className={BOTON_SECUNDARIO}>
            ← Volver a cobranzas
          </Link>
        </Panel>
      </div>
    );
  }

  const propietario = propietarioPorId.get(elegida.propietarioId);
  const conGastos = tieneGrupos(elegida.propietarioId);
  const totalDeuda = elegida.deudores.reduce((s, d) => s + d.saldo, 0);
  const pagada = pagadaDe(elegida.propietarioId);
  const numeros = numerosDe(elegida);
  const claveRendicion = CLAVE_MENSAJE.rendicion(elegida.propietarioId, periodo);
  const [firma, mandados] = await Promise.all([
    traerFirmaMensajes(),
    traerMensajesMandados([claveRendicion]),
  ]);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={`Rendición a ${propietario?.nombre ?? "?"}`}
        bajada={`Cuentas de ${nombrePeriodo(periodo)}: lo que entró de sus propiedades${conGastos ? ", lo que se gastó" : ""} y lo que queda para girar.`}
        acciones={
          <SelectorPeriodo periodo={periodo} ocultos={{ propietario: elegida.propietarioId }} />
        }
      />
      {avisoError}

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="overflow-hidden lg:col-span-3">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-200">
              <Fila texto="Cobrado en el período" monto={numeros.totalCobrado} />
              {numeros.cobradoMesesAnteriores > 0 && (
              <Fila
                texto="Cobrado de meses ya rendidos"
                monto={numeros.cobradoMesesAnteriores}
                nota={
                  pagada
                    ? undefined
                    : elegida.tardios
                        .map((t) => `${t.codigoLocal} · ${nombrePeriodo(t.periodo)} · ${pesos(t.monto)}`)
                        .join(" — ")
                }
              />
              )}
              {conGastos && (
                <Fila
                  texto="Gastos comunes pagados"
                  monto={-numeros.totalGastos}
                  nota={`incluye ${pesos(numeros.gastosLocalesVacantes)} de propiedades vacías`}
                />
              )}
              {(numeros.arreglos ?? 0) > 0 && (
                <Fila
                  texto="Arreglos pagados por la administración"
                  monto={-(numeros.arreglos ?? 0)}
                  nota={
                    pagada
                      ? undefined
                      : elegida.detalleArreglos
                          .map((a) => `${a.codigoLocal} · ${a.descripcion} · ${pesos(a.monto)}`)
                          .join(" — ")
                  }
                />
              )}
              {(numeros.retenidoDeposito ?? 0) > 0 && (
                <Fila texto="Retenido del depósito por daños" monto={numeros.retenidoDeposito ?? 0} />
              )}
              <Fila
                texto={`Comisión del administrador · ${porcentaje(propietario?.comisionPorcentaje ?? 0)} sobre ${sobre}`}
                monto={-numeros.comision}
              />
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 bg-slate-900">
                <td className="px-5 py-5 font-medium text-slate-200">Neto a girar</td>
                <td className="px-5 py-5 text-right text-2xl font-semibold tabular-nums text-white">
                  {pesos(numeros.netoAlDuenio)}
                </td>
              </tr>
            </tfoot>
          </table>
        </Panel>

        <Panel className="p-5 lg:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Propiedades con saldo pendiente
            </h2>
            {elegida.deudores.length > 0 && (
              <span className="text-sm font-semibold tabular-nums text-red-700">
                {pesos(totalDeuda)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-slate-600">El dueño siempre pregunta quién no pagó.</p>

          {elegida.deudores.length === 0 ? (
            <p className="mt-5 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
              Cobranza completa: no hay saldos pendientes.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200">
              {elegida.deudores.map((d) => (
                <li
                  key={d.codigoLocal}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="font-semibold text-slate-900">{d.codigoLocal}</span>
                  <span className="tabular-nums font-medium text-red-700">
                    {pesos(d.saldo)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-300 bg-slate-100">
            <tr>
              <Th>Propiedad</Th>
              <Th alineado="derecha">Liquidado</Th>
              <Th alineado="derecha">Cobrado</Th>
              <Th alineado="derecha">Saldo</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {elegida.detalle.map((d) => (
              <tr key={d.codigoLocal}>
                <td className="px-4 py-3 font-semibold text-slate-900">{d.codigoLocal}</td>
                <td className="px-4 py-3 text-right tabular-nums">{pesos(d.total)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{pesos(d.cobrado)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{d.saldo > 0 ? pesos(d.saldo) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Panel className="flex flex-wrap items-center gap-4 p-5">
        {pagada ? (
          <div className="flex flex-wrap items-center gap-3">
            <Badge tono="verde">
              Pagada el {fechaLegible(pagada.pagadaEl)} por {medioDePago(pagada.medio).toLowerCase()}
            </Badge>
            {sePuedeDeshacer(pagada, datos.todasLasPagadas) ? (
              <form action={deshacerRendicion}>
                <input type="hidden" name="periodo" value={periodo} />
                <input type="hidden" name="propietarioId" value={elegida.propietarioId} />
                <button className={BOTON_CHICO_ALERTA}>
                  <Undo2 className="h-3.5 w-3.5" aria-hidden />
                  Deshacer
                </button>
              </form>
            ) : (
              <span className="text-sm text-slate-600">
                Para deshacerla, primero deshacé la del mes siguiente.
              </span>
            )}
          </div>
        ) : (
          <form action={marcarRendicionPagada} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="periodo" value={periodo} />
            <input type="hidden" name="propietarioId" value={elegida.propietarioId} />
            <label className="text-sm">
              <span className={ETIQUETA}>Se le pagó el</span>
              <input type="date" name="fecha" defaultValue={hoy} max={hoy} className={CAMPO} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Cómo</span>
              <select name="medio" className={CAMPO}>
                {Object.entries(MEDIOS_DE_PAGO).map(([clave, t]) => (
                  <option key={clave} value={clave}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <button className={BOTON_PRIMARIO}>
              <CircleCheck className="h-4 w-4" aria-hidden />
              Marcar como pagada
            </button>
            <p className="w-full text-sm text-slate-600">
              Queda congelada con estos números. Lo que se cobre después de este mes va en la próxima.
            </p>
          </form>
        )}
        <a
          href={`/rendicion/pdf?periodo=${periodo}&propietario=${elegida.propietarioId}`}
          download
          className={BOTON_SECUNDARIO}
        >
          <Download className="h-4 w-4" aria-hidden />
          Descargar PDF
        </a>
        {!filtro && (
          <Link href={`/rendicion?periodo=${periodo}`} className={`${BOTON_SECUNDARIO} ml-auto`}>
            ← Todos los propietarios
          </Link>
        )}
      </Panel>

      {propietario && (
        <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold text-slate-900">Mandársela a {propietario.nombre}</h2>
            <p className="mt-1 text-sm text-slate-600">
              Se abre WhatsApp o el mail con el resumen escrito. El PDF se adjunta a mano: bajalo con
              <em> Descargar PDF</em>.
            </p>
          </div>
          <MandarMensaje
            clave={claveRendicion}
            mensaje={mensajeRendicion({
              propietario: propietario.nombre,
              periodo,
              rendicion: {
                totalCobrado: numeros.totalCobrado,
                cobradoMesesAnteriores: numeros.cobradoMesesAnteriores,
                totalGastos: numeros.totalGastos,
                arreglos: numeros.arreglos ?? 0,
                retenidoDeposito: numeros.retenidoDeposito ?? 0,
                comision: numeros.comision,
                netoAlDuenio: numeros.netoAlDuenio,
                deudores: elegida.deudores,
              },
              pagada: pagada ? { pagadaEl: pagada.pagadaEl, medio: pagada.medio } : null,
              firma,
            })}
            telefono={propietario.telefono}
            email={propietario.email}
            ultimo={mandados.get(claveRendicion) ?? null}
          />
        </Panel>
      )}
    </div>
  );
}

function Fila({
  texto,
  monto,
  nota,
}: {
  texto: string;
  monto: number;
  nota?: string;
}) {
  const negativo = monto < 0;
  return (
    <tr>
      <td className="px-5 py-4">
        <span className="text-slate-700">{texto}</span>
        {nota && <span className="mt-0.5 block text-xs text-slate-600">{nota}</span>}
      </td>
      <td
        className={`px-5 py-4 text-right text-base font-medium tabular-nums ${
          negativo ? "text-red-700" : "text-slate-900"
        }`}
      >
        {pesos(monto)}
      </td>
    </tr>
  );
}
