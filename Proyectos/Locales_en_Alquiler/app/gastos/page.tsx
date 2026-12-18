import Link from "next/link";
import { periodoDeLaPantalla } from "@/lib/periodo";
import { SelectorPeriodo } from "@/app/componentes/SelectorPeriodo";
import {
  traerGastos,
  traerGrupos,
  traerPropietarios,
  traerContratosVigentes,
  traerLocales,
  traerLocatarios,
  traerRendicionesPagadas,
} from "@/lib/db/consultas";
import { soloDe } from "@/lib/dominio/agrupar";
import { filtroPropietario } from "@/lib/filtro";
import { pesos, nombrePeriodo, porcentaje } from "@/lib/formato";
import { agregarGasto, eliminarGasto } from "./acciones";
import { SelectorGrupo } from "./SelectorGrupo";
import {
  BOTON_PRIMARIO,
  CAMPO,
  ETIQUETA,
  EncabezadoPagina,
  Metrica,
  Panel,
  Th,
  Vacio,
  BOTON_CHICO_ALERTA,
} from "@/app/componentes/ui";
import { CampoMonto } from "@/app/componentes/CampoMonto";
import { Trash2 } from "lucide-react";
import { repartoDeGastos } from "@/lib/dominio/prorrateo";
import { activoEn } from "@/lib/dominio/bajas";
import { gastosCerrados } from "@/lib/dominio/rendicion";

export const dynamic = "force-dynamic";

export default async function GastosPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; grupo?: string; error?: string }>;
}) {
  const { periodo: periodoPedido, grupo: grupoPedido, error } = await searchParams;
  const periodo = await periodoDeLaPantalla(periodoPedido);
  const [todos, todosGrupos, propietarios, locales, contratos, locatarios, pagadas] = await Promise.all([
    traerGastos(periodo),
    traerGrupos(),
    traerPropietarios(),
    traerLocales(),
    traerContratosVigentes(periodo),
    traerLocatarios(),
    traerRendicionesPagadas(),
  ]);

  // Con un propietario elegido en el menu, solo sus grupos.
  const filtro = await filtroPropietario(propietarios);
  const grupos = soloDe(todosGrupos, (g) => g.propietarioId, filtro);

  /*
    Los gastos se cargan por grupo: cada uno es una galeria o un edificio, con
    sus gastos. Si hay uno solo se entra directo, y una galeria de un dueno no
    nota ninguna diferencia con antes.
  */
  const grupo = grupos.find((g) => g.id === grupoPedido) ?? grupos[0];
  if (!grupo) {
    return (
      <div className="space-y-6">
        <EncabezadoPagina
          titulo="Gastos comunes"
          bajada={filtro ? "Este propietario no tiene gastos comunes." : "Ningún propietario tiene gastos comunes."}
        />
        <Vacio>
          Los gastos comunes se activan armando un grupo de propiedades en un
          propietario (una galería, un edificio).
          <br />
          <Link href="/" className="mt-2 inline-block font-medium underline">
            Ir a propietarios
          </Link>
        </Vacio>
      </div>
    );
  }

  const nombrePropietario = new Map(propietarios.map((p) => [p.id, p.nombre]));
  const gastos = todos.filter((g) => g.grupoId === grupo.id);
  const total = gastos.reduce((s, g) => s + g.monto, 0);
  const duenio = nombrePropietario.get(grupo.propietarioId) ?? "el dueño";
  const cerrado = gastosCerrados(grupo.propietarioId, periodo, pagadas);
  const reparto = repartoDeGastos({
    periodo,
    criterio: grupo.criterioProrrateo,
    locales: locales.filter((l) => l.grupoId === grupo.id && activoEn(l, periodo)),
    contratos,
    locatarios,
    total,
  });
  const sumar = (campo: "delInquilino" | "delDuenio") =>
    reparto.reduce((s, r) => s + r[campo], 0);
  const mayor = gastos.reduce((m, g) => Math.max(m, g.monto), 0);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={`Gastos comunes · ${grupo.nombre}`}
        bajada={`Lo que gastó ${grupo.nombre} (${nombrePropietario.get(grupo.propietarioId) ?? "?"}) en ${nombrePeriodo(periodo)}. Se reparte entre sus propiedades.`}
        acciones={
          <div className="flex flex-wrap items-end gap-3">
            {grupos.length > 1 && (
              <SelectorGrupo
                grupos={grupos.map((g) => ({
                  id: g.id,
                  texto: `${g.nombre} · ${nombrePropietario.get(g.propietarioId) ?? "?"}`,
                }))}
                elegido={grupo.id}
                periodo={periodo}
              />
            )}
            <SelectorPeriodo periodo={periodo} ocultos={{ grupo: grupo.id }} />
          </div>
        }
      />

      {(error || cerrado) && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error ??
            `La rendición de ${nombrePeriodo(periodo)} a ${duenio} ya está pagada: estos gastos no se pueden cambiar.`}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Metrica etiqueta="Total a repartir" valor={pesos(total)} tono="acento" />
        <Metrica etiqueta="Conceptos" valor={String(gastos.length)} />
        <Metrica
          etiqueta="Período"
          valor={nombrePeriodo(periodo)}
          nota="cambialo arriba a la derecha"
        />
      </div>

      <Panel className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-300 bg-slate-100">
            <tr>
              <Th>Concepto</Th>
              <Th>Proveedor</Th>
              <Th alineado="derecha">Monto</Th>
              <Th alineado="derecha">Peso</Th>
              <Th />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {gastos.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-slate-600"
                >
                  No hay gastos cargados en {nombrePeriodo(periodo)}. Cargá el primero
                  con el formulario de abajo.
                </td>
              </tr>
            )}
            {gastos.map((g) => (
              <tr key={g.id} className="transition hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {g.concepto}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {g.proveedor || <span className="text-slate-500">—</span>}
                </td>
                <td className="px-4 py-3 text-right font-medium text-slate-900">
                  {pesos(g.monto)}
                </td>
                <td className="px-4 py-3">
                  <div
                    className="ml-auto h-1.5 w-24 overflow-hidden rounded-full bg-slate-100"
                    title={`${((g.monto / total) * 100).toFixed(1)}% del total`}
                  >
                    <div
                      className="h-full rounded-full bg-blue-400"
                      style={{ width: `${mayor > 0 ? (g.monto / mayor) * 100 : 0}%` }}
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  {!cerrado && (
                    <form action={eliminarGasto}>
                      <input type="hidden" name="id" value={g.id} />
                      <button className={BOTON_CHICO_ALERTA}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        Borrar
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 bg-slate-50">
            <tr>
              <td colSpan={2} className="px-4 py-3.5 font-medium text-slate-700">
                Total a repartir
              </td>
              <td className="px-4 py-3.5 text-right text-base font-semibold text-slate-900">
                {pesos(total)}
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </Panel>

      {total > 0 && (
        <Panel className="overflow-x-auto">
          <div className="px-5 pt-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Cómo se reparte en {nombrePeriodo(periodo)}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Cada propiedad paga su parte en la liquidación de su inquilino, por los días que
              estuvo alquilada.
            </p>
          </div>
          <table className="mt-3 w-full text-sm">
            <thead className="border-y border-slate-300 bg-slate-100">
              <tr>
                <Th>Propiedad</Th>
                <Th alineado="derecha">Le toca</Th>
                <Th>Lo paga el inquilino</Th>
                <Th alineado="derecha">Queda a cargo de {duenio}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {reparto.map((r) => (
                <tr key={r.localId}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{r.codigoLocal}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {porcentaje(r.fraccion)} · {pesos(r.parte)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {r.inquilino ? (
                      <>
                        {r.inquilino} · <span className="tabular-nums">{pesos(r.delInquilino)}</span>
                        {r.diasOcupada < r.diasDelMes && (
                          <span className="ml-1 text-xs text-sky-800">
                            ({r.diasOcupada} de {r.diasDelMes} días)
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-amber-700">vacía</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {r.delDuenio > 0 ? pesos(r.delDuenio) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-slate-200 bg-slate-50">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-700">Total</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">{pesos(total)}</td>
                <td className="px-4 py-3 font-semibold tabular-nums">{pesos(sumar("delInquilino"))}</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">
                  {pesos(sumar("delDuenio"))}
                </td>
              </tr>
            </tfoot>
          </table>
          <p className="px-5 py-4 text-sm text-slate-600">
            Lo que queda a cargo de {duenio} se descuenta de su rendición: no hay que cobrárselo.
          </p>
        </Panel>
      )}

      {!cerrado && (
        <Panel className="p-5">
          <h2 className="text-sm font-semibold text-slate-900">Agregar un gasto</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Se suma a {nombrePeriodo(periodo)} y entra en el próximo cierre.
          </p>
          <form
            action={agregarGasto}
            className="mt-4 flex flex-wrap items-end gap-3"
          >
            <input type="hidden" name="periodo" value={periodo} />
            <input type="hidden" name="grupoId" value={grupo.id} />
            <label className="text-sm">
              <span className={ETIQUETA}>Concepto</span>
              <input name="concepto" required className={CAMPO} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Proveedor</span>
              <input name="proveedor" className={CAMPO} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Monto</span>
              <CampoMonto name="monto" required className={`${CAMPO} w-40 text-right`} />
            </label>
            <button className={BOTON_PRIMARIO}>Agregar gasto</button>
          </form>
        </Panel>
      )}
    </div>
  );
}
