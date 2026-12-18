import Link from "next/link";
import { hoy as hoyArgentina, mesActual } from "@/lib/reloj";
import { notFound } from "next/navigation";
import {
  traerArreglosDeLocal,
  traerContratos,
  traerGrupos,
  traerHistorialLocal,
  traerLocatarios,
  traerPropietario,
  traerServicios,
  traerIndices,
} from "@/lib/db/consultas";
import { armarHistorial, type EstadoMes } from "@/lib/dominio/historial";
import { motivoParaNoDarDeBajaPropiedad } from "@/lib/dominio/bajas";
import { NOMBRE_TIPO } from "@/lib/dominio/propietarios";
import { pesos, nombrePeriodo, fechaLegible, medioDePago } from "@/lib/formato";
import {
  Badge,
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  CAMPO,
  ETIQUETA,
  EncabezadoPagina,
  Metrica,
  Panel,
  Th,
  Vacio,
  BOTON_CHICO,
  BOTON_CHICO_ALERTA,
} from "@/app/componentes/ui";
import { ServiciosPropiedad } from "./Servicios";
import { darDeBajaPropiedadAccion, editarPropiedad, reactivarPropiedad } from "./acciones";
import { Archive, Pencil, Receipt } from "lucide-react";
import { ContratoVigente } from "./ContratoVigente";
import { Arreglos } from "./Arreglos";

export const dynamic = "force-dynamic";

const ESTADO: Record<
  EstadoMes,
  { tono: "verde" | "ambar" | "rojo" | "gris"; texto: (dias: number) => string }
> = {
  a_termino: { tono: "verde", texto: () => "a término" },
  pago_tarde: { tono: "ambar", texto: (d) => `pagó tarde · ${d} días` },
  debe: { tono: "rojo", texto: (d) => `debe · ${d} días` },
  pendiente: { tono: "gris", texto: () => "pendiente" },
};

export default async function HistorialPropiedadPage({
  params,
  searchParams,
}: {
  params: Promise<{ codigo: string }>;
  searchParams: Promise<{
    error?: string;
    servicio?: string;
    errorDatos?: string;
    errorArreglo?: string;
    arreglo?: string;
  }>;
}) {
  const { codigo } = await params;
  const { error, servicio, errorDatos, errorArreglo, arreglo } = await searchParams;
  const hoy = hoyArgentina();
  const datos = await traerHistorialLocal(decodeURIComponent(codigo), hoy);
  if (!datos) notFound();

  const { local, locatarioActual, liquidaciones } = datos;
  const h = armarHistorial(liquidaciones, hoy);
  const [propietario, grupos, servicios, contratos, locatarios, indices, arreglos] = await Promise.all([
    traerPropietario(local.propietarioId),
    traerGrupos(),
    traerServicios(local.id),
    traerContratos(),
    traerLocatarios(),
    traerIndices(),
    traerArreglosDeLocal(local.id),
  ]);
  const grupo = grupos.find((g) => g.id === local.grupoId);
  const motivoBaja = motivoParaNoDarDeBajaPropiedad(local, contratos, locatarios, grupos, hoy);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={`${local.codigo} · ${local.descripcion}`}
        bajada={
          <>
            {local.dadoDeBajaEl && (
              <>
                <Badge tono="ambar">Dada de baja el {fechaLegible(local.dadoDeBajaEl)}</Badge>{" "}
              </>
            )}
            De{" "}
            <Link
              href={`/propietarios/${local.propietarioId}`}
              className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900"
            >
              {propietario?.nombre ?? "?"}
            </Link>
            {local.direccion ? ` · ${local.direccion}` : ""}
            {grupo ? ` · gastos del grupo ${grupo.nombre}` : ""}.{" "}
            {locatarioActual
              ? // "S.R.L." ya trae su punto: no se le agrega otro.
                `Hoy la alquila ${locatarioActual}${locatarioActual.endsWith(".") ? "" : "."}`
              : "Hoy está vacía."}
          </>
        }
        acciones={
          <Link href="/propiedades" className={BOTON_SECUNDARIO}>
            ← Propiedades
          </Link>
        }
      />

      {!local.dadoDeBajaEl && (
        <ContratoVigente
          local={local}
          contratos={contratos}
          locatarios={locatarios}
          indices={indices}
          hoy={hoy}
          periodo={mesActual()}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <Metrica
          etiqueta="Deuda actual"
          valor={pesos(h.deuda)}
          tono={h.deuda > 0 ? "alerta" : "positivo"}
        />
        <Metrica
          etiqueta="Meses a término"
          valor={`${h.mesesATermino} de ${h.mesesLiquidados}`}
        />
        <Metrica etiqueta="Atraso promedio" valor={`${h.atrasoPromedio} días`} />
        <Metrica
          etiqueta="Último pago"
          valor={
            h.ultimoPago
              ? `${fechaLegible(h.ultimoPago.fecha)} · ${pesos(h.ultimoPago.monto)}`
              : "—"
          }
        />
      </div>

      {errorDatos && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {errorDatos}
        </div>
      )}

      <Panel className="p-5">
        <h2 className="text-sm font-semibold text-slate-900">Datos de la propiedad</h2>
        <details className="group mt-3">
          <summary className={`${BOTON_CHICO} cursor-pointer list-none`}>
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            Editar datos
          </summary>
          <form action={editarPropiedad} className="mt-4 grid gap-4 sm:grid-cols-3">
            <input type="hidden" name="localId" value={local.id} />
            <input type="hidden" name="codigoActual" value={local.codigo} />
            <label className="text-sm">
              <span className={ETIQUETA}>Código</span>
              <input name="codigo" required defaultValue={local.codigo} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Tipo</span>
              <select name="tipo" defaultValue={local.tipo} className={`${CAMPO} w-full`}>
                {Object.entries(NOMBRE_TIPO).map(([valor, nombre]) => (
                  <option key={valor} value={valor}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Superficie (m²)</span>
              <input
                name="superficie"
                inputMode="decimal"
                defaultValue={local.superficieM2 || ""}
                className={`${CAMPO} w-full`}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className={ETIQUETA}>Dirección</span>
              <input name="direccion" defaultValue={local.direccion} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Descripción</span>
              <input name="descripcion" defaultValue={local.descripcion} className={`${CAMPO} w-full`} />
            </label>
            <div className="sm:col-span-3">
              <button className={BOTON_PRIMARIO}>Guardar cambios</button>
            </div>
          </form>
        </details>
      </Panel>

      <Panel className="p-5">
        {local.dadoDeBajaEl ? (
          <form action={reactivarPropiedad} className="flex flex-wrap items-center gap-4">
            <input type="hidden" name="localId" value={local.id} />
            <input type="hidden" name="codigo" value={local.codigo} />
            <p className="text-sm text-slate-700">Dada de baja el {fechaLegible(local.dadoDeBajaEl)}.</p>
            <button className={BOTON_SECUNDARIO}>Reactivar</button>
          </form>
        ) : motivoBaja ? (
          <p className="text-sm text-slate-600">Para darla de baja: {motivoBaja}</p>
        ) : (
          <details className="group">
            <summary className={`${BOTON_CHICO_ALERTA} cursor-pointer list-none`}>
              <Archive className="h-3.5 w-3.5" aria-hidden />
              Dar de baja {local.codigo}
            </summary>
            <form action={darDeBajaPropiedadAccion} className="mt-3 flex flex-wrap items-end gap-3">
              <input type="hidden" name="localId" value={local.id} />
              <input type="hidden" name="codigo" value={local.codigo} />
              <label className="text-sm">
                <span className={ETIQUETA}>Desde</span>
                <input type="date" name="fecha" defaultValue={hoy} className={CAMPO} />
              </label>
              <button className="rounded-lg bg-amber-700 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-amber-800">
                Confirmar baja
              </button>
              <p className="w-full text-xs text-slate-600">
                No se borra nada: deja de aparecer en las listas y su historia queda acá.
              </p>
            </form>
          </details>
        )}
      </Panel>

      <ServiciosPropiedad
        localId={local.id}
        codigo={local.codigo}
        servicios={servicios}
        mes={mesActual()}
        error={error}
        aviso={servicio}
      />

      <Arreglos
        localId={local.id}
        codigo={local.codigo}
        arreglos={arreglos}
        hoy={hoy}
        mes={mesActual()}
        error={errorArreglo}
        aviso={arreglo}
      />

      {h.meses.length === 0 ? (
        <Vacio>Esta propiedad todavía no tiene liquidaciones.</Vacio>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Período</Th>
                <Th>Inquilino</Th>
                <Th>Vence</Th>
                <Th alineado="derecha">Total</Th>
                <Th alineado="derecha">Cobrado</Th>
                <Th alineado="derecha">Saldo</Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            {h.meses.map((m) => (
              <tbody key={m.id} className="border-b border-slate-100">
                <tr className={m.estado === "debe" ? "bg-red-50/40" : undefined}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      {nombrePeriodo(m.periodo)}
                      <Link href={`/cobranzas/liquidacion/${m.id}`} className={BOTON_CHICO}>
                        <Receipt className="h-3.5 w-3.5" aria-hidden />
                        Liquidación y recibos
                      </Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{m.locatario}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                    {fechaLegible(m.fechaVencimiento)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700">
                    {pesos(m.total)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    {pesos(m.cobrado)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {m.saldo > 0 ? pesos(m.saldo) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tono={ESTADO[m.estado].tono}>
                      {ESTADO[m.estado].texto(m.diasDeAtraso)}
                    </Badge>
                  </td>
                </tr>
                {m.pagos.map((p, i) => (
                  <tr key={i} className="text-xs text-slate-600">
                    <td />
                    <td colSpan={3} className="px-4 pb-2">
                      Pago del {fechaLegible(p.fecha)} · {medioDePago(p.medio)}
                      {p.diasDeAtraso > 0
                        ? ` · ${p.diasDeAtraso} días tarde`
                        : " · en fecha"}
                    </td>
                    <td className="px-4 pb-2 text-right">{pesos(p.monto)}</td>
                    <td colSpan={2} />
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </Panel>
      )}
    </div>
  );
}
