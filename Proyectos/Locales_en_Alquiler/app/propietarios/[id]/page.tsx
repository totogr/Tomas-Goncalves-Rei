import Link from "next/link";
import { notFound } from "next/navigation";
import {
  traerContratos,
  traerDeudas,
  traerGrupos,
  traerLocales,
  traerLocatarios,
  traerPropietario,
} from "@/lib/db/consultas";
import { NOMBRE_CRITERIO, NOMBRE_TIPO } from "@/lib/dominio/propietarios";
import { hoy as hoyArgentina, mesActual } from "@/lib/reloj";
import { fechaLegible, nombrePeriodo, pesos, porcentaje } from "@/lib/formato";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  CAMPO,
  ETIQUETA,
  EncabezadoPagina,
  Panel,
  Th,
  Vacio,
  FILA_CON_LINK,
  LINK_DE_FILA,
  BOTON_CHICO,
  BOTON_CHICO_ALERTA,
} from "@/app/componentes/ui";
import {
  cambiarComision,
  darDeAltaPropiedad,
  darDeBajaPropietarioAccion,
  editarPropietario,
  reactivarPropietario,
} from "../acciones";
import { activoElDia, motivoParaNoDarDeBajaPropietario } from "@/lib/dominio/bajas";
import { reactivarPropiedad } from "@/app/propiedades/[codigo]/acciones";
import { Archive, Pencil, Receipt } from "lucide-react";

export const dynamic = "force-dynamic";

const AVISOS: Record<string, string> = {
  alta: "Propietario cargado. Ahora sumale sus propiedades.",
  comision: "Comisión actualizada. Se aplica desde la próxima rendición.",
  propiedad: "Propiedad cargada. Ya se le puede hacer un contrato.",
  grupo: "Grupo de gastos guardado.",
};

export default async function PropietarioPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string; codigo?: string }>;
}) {
  const { id } = await params;
  const { aviso, error, codigo } = await searchParams;
  const propietario = await traerPropietario(id);
  if (!propietario) notFound();

  const hoy = hoyArgentina();
  const [locales, contratos, locatarios, deudas, grupos] = await Promise.all([
    traerLocales(),
    traerContratos(),
    traerLocatarios(),
    traerDeudas(),
    traerGrupos(),
  ]);

  const todasSuyas = locales.filter((l) => l.propietarioId === id);
  const suyas = todasSuyas.filter((l) => activoElDia(l, hoy));
  const dadasDeBaja = todasSuyas.filter((l) => !activoElDia(l, hoy));
  const susGrupos = grupos.filter((g) => g.propietarioId === id);
  const grupoPorId = new Map(susGrupos.map((g) => [g.id, g]));
  const locatarioPorId = new Map(locatarios.map((t) => [t.id, t]));

  const deudaDe = new Map<string, number>();
  for (const d of deudas) deudaDe.set(d.localId, (deudaDe.get(d.localId) ?? 0) + d.saldo);

  const inquilinoHoy = (localId: string) => {
    const c = contratos.find(
      (x) => x.localId === localId && x.fechaInicio <= hoy && hoy <= x.fechaFin,
    );
    return c ? (locatarioPorId.get(c.locatarioId)?.razonSocial ?? "?") : null;
  };

  const mes = mesActual();
  const motivoBaja = motivoParaNoDarDeBajaPropietario(propietario, locales, hoy);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={propietario.nombre}
        bajada={
          [propietario.cuit && `CUIT ${propietario.cuit}`, propietario.email, propietario.telefono]
            .filter(Boolean)
            .join(" · ") || "Propietario"
        }
        acciones={
          <div className="flex flex-wrap gap-3">
            <Link href="/" className={BOTON_SECUNDARIO}>
              ← Propietarios
            </Link>
            <Link href={`/rendicion?periodo=${mes}&propietario=${id}`} className={BOTON_PRIMARIO}>
              Ver su rendición de {nombrePeriodo(mes)}
            </Link>
          </div>
        }
      />

      {aviso && AVISOS[aviso] && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {aviso === "propiedad" && codigo ? `${codigo}: ` : ""}
          {AVISOS[aviso]}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      <Panel className="flex flex-wrap items-end gap-4 p-5">
        <div className="min-w-64 flex-1">
          <h2 className="text-sm font-semibold text-slate-900">Comisión del administrador</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Hoy: {porcentaje(propietario.comisionPorcentaje)} sobre el alquiler cobrado de sus
            propiedades (las expensas y la mora no comisionan). Cada propietario tiene la suya.
          </p>
        </div>
        <form action={cambiarComision} className="flex items-end gap-2">
          <input type="hidden" name="propietarioId" value={id} />
          <label className="text-sm">
            <span className={ETIQUETA}>Nueva comisión (%)</span>
            <input
              name="comision"
              required
              inputMode="decimal"
              defaultValue={Math.round(propietario.comisionPorcentaje * 10000) / 100}
              className={`${CAMPO} w-28 text-right`}
            />
          </label>
          <button className={`${BOTON_SECUNDARIO} h-[38px]`}>Cambiar</button>
        </form>
      </Panel>

      <Panel className="p-5">
        <h2 className="text-sm font-semibold text-slate-900">Datos del propietario</h2>
        <details className="group mt-3">
          <summary className={`${BOTON_CHICO} cursor-pointer list-none`}>
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            Editar datos
          </summary>
          <form action={editarPropietario} className="mt-4 grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="propietarioId" value={id} />
            <label className="text-sm">
              <span className={ETIQUETA}>Nombre o razón social</span>
              <input name="nombre" required defaultValue={propietario.nombre} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>CUIT</span>
              <input name="cuit" defaultValue={propietario.cuit} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Email</span>
              <input name="email" type="email" defaultValue={propietario.email} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Teléfono</span>
              <input name="telefono" defaultValue={propietario.telefono} className={`${CAMPO} w-full`} />
            </label>
            <div className="sm:col-span-2">
              <button className={BOTON_PRIMARIO}>Guardar cambios</button>
            </div>
          </form>
        </details>
      </Panel>

      <Panel className="p-5">
        {propietario.dadoDeBajaEl ? (
          <form action={reactivarPropietario} className="flex flex-wrap items-center gap-4">
            <input type="hidden" name="propietarioId" value={id} />
            <p className="text-sm text-slate-700">
              Dado de baja el {fechaLegible(propietario.dadoDeBajaEl)}.
            </p>
            <button className={BOTON_SECUNDARIO}>Reactivar</button>
          </form>
        ) : motivoBaja ? (
          <p className="text-sm text-slate-600">
            Para darlo de baja no tiene que tener propiedades activas. {motivoBaja}
          </p>
        ) : (
          <details className="group">
            <summary className={`${BOTON_CHICO_ALERTA} cursor-pointer list-none`}>
              <Archive className="h-3.5 w-3.5" aria-hidden />
              Dar de baja a {propietario.nombre}
            </summary>
            <form action={darDeBajaPropietarioAccion} className="mt-3 flex flex-wrap items-end gap-3">
              <input type="hidden" name="propietarioId" value={id} />
              <label className="text-sm">
                <span className={ETIQUETA}>Desde</span>
                <input type="date" name="fecha" defaultValue={hoy} className={CAMPO} />
              </label>
              <button className="rounded-lg bg-amber-700 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-amber-800">
                Confirmar baja
              </button>
              <p className="w-full text-xs text-slate-600">
                No se borra nada: deja de aparecer en las listas y sus rendiciones viejas quedan.
              </p>
            </form>
          </details>
        )}
      </Panel>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-widest text-slate-600 uppercase">
          Sus propiedades
        </h2>
        {suyas.length === 0 ? (
          <Vacio>Todavía no tiene propiedades. Cargá la primera acá abajo.</Vacio>
        ) : (
          <Panel className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-300 bg-slate-100">
                <tr>
                  <Th>Propiedad</Th>
                  <Th>Dirección</Th>
                  <Th>Inquilino hoy</Th>
                  <Th>Gastos comunes</Th>
                  <Th alineado="derecha">Deuda</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {suyas.map((l) => {
                  const inquilino = inquilinoHoy(l.id);
                  const deuda = deudaDe.get(l.id) ?? 0;
                  const grupo = l.grupoId ? grupoPorId.get(l.grupoId) : undefined;
                  return (
                    <tr key={l.id} className={FILA_CON_LINK}>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        <Link href={`/propiedades/${l.codigo}`} className={LINK_DE_FILA}>
                          {l.codigo}
                        </Link>
                        <span className="mt-0.5 block text-[11px] font-normal text-slate-600">
                          {NOMBRE_TIPO[l.tipo]} · {l.descripcion}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{l.direccion || "—"}</td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {inquilino ?? <span className="text-amber-700">vacía</span>}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {grupo ? grupo.nombre : <span className="text-slate-500">—</span>}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {deuda > 0 ? (
                          <span className="font-semibold text-red-700">{pesos(deuda)}</span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        )}

        <details className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <summary className="cursor-pointer list-none text-sm font-medium text-slate-700 group-open:text-slate-900">
            + Agregar propiedad
          </summary>
          <form action={darDeAltaPropiedad} className="mt-4 grid gap-4 sm:grid-cols-3">
            <input type="hidden" name="propietarioId" value={id} />
            <label className="text-sm">
              <span className={ETIQUETA}>Código</span>
              <input name="codigo" required placeholder="D-05" className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Tipo</span>
              <select name="tipo" defaultValue="depto" className={`${CAMPO} w-full`}>
                {Object.entries(NOMBRE_TIPO).map(([valor, nombre]) => (
                  <option key={valor} value={valor}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Superficie (m²)</span>
              <input name="superficie" inputMode="decimal" className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className={ETIQUETA}>Dirección</span>
              <input name="direccion" placeholder="Av. Corrientes 1234 6°B" className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Descripción</span>
              <input name="descripcion" placeholder="2 ambientes" className={`${CAMPO} w-full`} />
            </label>
            <div className="sm:col-span-3">
              <button className={BOTON_PRIMARIO}>Guardar propiedad</button>
            </div>
          </form>
        </details>
        {dadasDeBaja.length > 0 && (
          <details className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <summary className="cursor-pointer text-sm font-medium text-slate-700">
              Dadas de baja ({dadasDeBaja.length})
            </summary>
            <ul className="mt-3 divide-y divide-slate-200 text-sm">
              {dadasDeBaja.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                  <span>
                    <Link href={`/propiedades/${l.codigo}`} className="font-medium text-slate-900 hover:underline">
                      {l.codigo}
                    </Link>
                    <span className="ml-2 text-xs text-slate-600">
                      dada de baja el {fechaLegible(l.dadoDeBajaEl!)}
                    </span>
                  </span>
                  <form action={reactivarPropiedad}>
                    <input type="hidden" name="localId" value={l.id} />
                    <input type="hidden" name="codigo" value={l.codigo} />
                    <button className={BOTON_SECUNDARIO}>Reactivar</button>
                  </form>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-widest text-slate-600 uppercase">
          Gastos comunes
        </h2>
        {susGrupos.length === 0 ? (
          <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
            <p className="max-w-2xl text-sm text-slate-600">
              No tiene gastos comunes. Si varias de sus propiedades comparten gastos
              (una galería, un edificio), armá un grupo: los gastos que cargues se
              reparten entre ellas y se descuentan de su rendición.
            </p>
            {suyas.length > 0 && (
              <Link href={`/propietarios/${id}/grupos/nuevo`} className={BOTON_SECUNDARIO}>
                Crear grupo de gastos
              </Link>
            )}
          </Panel>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {susGrupos.map((g) => {
                const miembros = suyas.filter((l) => l.grupoId === g.id);
                return (
                  <Panel key={g.id} className="p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-medium text-slate-900">{g.nombre}</h3>
                      <Link href={`/propietarios/${id}/grupos/${g.id}`} className={BOTON_CHICO}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden />
                        Editar grupo
                      </Link>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {NOMBRE_CRITERIO[g.criterioProrrateo]}
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-700">
                      {miembros.map((l) => (
                        <li key={l.id} className="flex justify-between">
                          <span>{l.codigo}</span>
                          {g.criterioProrrateo === "coeficiente" && (
                            <span className="tabular-nums text-slate-600">
                              {porcentaje(l.coeficienteGastos)}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                    <Link href={`/gastos?grupo=${g.id}`} className={`${BOTON_CHICO} mt-3`}>
                      <Receipt className="h-3.5 w-3.5" aria-hidden />
                      Cargar gastos
                    </Link>
                  </Panel>
                );
              })}
            </div>
            <Link href={`/propietarios/${id}/grupos/nuevo`} className={BOTON_SECUNDARIO}>
              Crear otro grupo
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
