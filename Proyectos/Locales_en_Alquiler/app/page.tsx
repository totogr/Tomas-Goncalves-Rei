import Link from "next/link";
import { Plus } from "lucide-react";
import {
  traerContratos,
  traerDeudas,
  traerGrupos,
  traerLocales,
  traerPropietarios,
} from "@/lib/db/consultas";
import { libreEl } from "@/lib/dominio/estadoContrato";
import { activoElDia } from "@/lib/dominio/bajas";
import { reactivarPropietario } from "./propietarios/acciones";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { fechaLegible, pesos, porcentaje } from "@/lib/formato";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  EncabezadoPagina,
  FILA_CON_LINK,
  LINK_DE_FILA,
  Panel,
  Th,
  Vacio,
} from "@/app/componentes/ui";

export const dynamic = "force-dynamic";

/*
  La entrada del sistema: los propietarios.

  Una galeria es un propietario con muchas propiedades; una inmobiliaria, muchos
  propietarios con una o dos cada uno. Los dos entran por aca y ven lo mismo.
  El ciclo del mes (cierre, cobranzas) es uno solo para todos, asi que va como
  una franja arriba y no adentro de cada propietario.
*/
export default async function PropietariosPage() {
  const hoy = hoyArgentina();
  const [propietarios, locales, contratos, deudas, grupos] = await Promise.all([
    traerPropietarios(),
    traerLocales(),
    traerContratos(),
    traerDeudas(),
    traerGrupos(),
  ]);
  const activos = propietarios.filter((p) => activoElDia(p, hoy));
  const dadosDeBaja = propietarios.filter((p) => !activoElDia(p, hoy));

  const propietarioDe = new Map(locales.map((l) => [l.id, l.propietarioId]));
  const deudaDe = new Map<string, number>();
  for (const d of deudas) {
    const p = propietarioDe.get(d.localId);
    if (p) deudaDe.set(p, (deudaDe.get(p) ?? 0) + d.saldo);
  }

  const pasos = [
    ...(grupos.length > 0 ? [{ href: "/gastos", texto: "Cargar gastos" }] : []),
    { href: "/cierre", texto: "Cerrar el mes" },
    { href: "/cobranzas", texto: "Registrar cobros" },
    { href: "/rendicion", texto: "Rendir a cada propietario" },
  ];

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Propietarios"
        bajada="Los dueños cuyas propiedades administrás. Entrá a uno para ver sus propiedades, su comisión y sus gastos comunes."
        acciones={
          <Link href="/propietarios/nuevo" className={BOTON_PRIMARIO}>
            <Plus className="h-4 w-4" aria-hidden />
            Nuevo propietario
          </Link>
        }
      />

      <Panel className="flex flex-wrap items-center gap-2 p-4">
        <span className="mr-2 text-xs font-semibold tracking-widest text-slate-600 uppercase">
          El mes
        </span>
        {pasos.map((p, i) => (
          <Link
            key={p.href}
            href={p.href}
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-200 hover:text-slate-900"
          >
            {i + 1}. {p.texto}
          </Link>
        ))}
      </Panel>

      {activos.length === 0 ? (
        <Vacio>Todavía no hay propietarios. Cargá el primero con “Nuevo propietario”.</Vacio>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Propietario</Th>
                <Th>Propiedades</Th>
                <Th alineado="derecha">Comisión</Th>
                <Th alineado="derecha">Le deben</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {activos.map((p) => {
                const suyas = locales.filter((l) => l.propietarioId === p.id && activoElDia(l, hoy));
                const ocupadas = suyas.filter((l) => !libreEl(l.id, contratos, hoy)).length;
                const deuda = deudaDe.get(p.id) ?? 0;
                return (
                  <tr key={p.id} className={FILA_CON_LINK}>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      <Link href={`/propietarios/${p.id}`} className={LINK_DE_FILA}>
                        {p.nombre}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {suyas.length} {suyas.length === 1 ? "propiedad" : "propiedades"}
                      <span className="ml-2 text-xs text-slate-600">
                        {ocupadas} ocupada{ocupadas === 1 ? "" : "s"} hoy
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-700">
                      {porcentaje(p.comisionPorcentaje)}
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

      {dadosDeBaja.length > 0 && (
        <details className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">
            Dados de baja ({dadosDeBaja.length})
          </summary>
          <ul className="mt-3 divide-y divide-slate-200 text-sm">
            {dadosDeBaja.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <span>
                  <Link href={`/propietarios/${p.id}`} className="font-medium text-slate-900 hover:underline">
                    {p.nombre}
                  </Link>
                  <span className="ml-2 text-xs text-slate-600">
                    dado de baja el {fechaLegible(p.dadoDeBajaEl!)}
                  </span>
                </span>
                <form action={reactivarPropietario}>
                  <input type="hidden" name="propietarioId" value={p.id} />
                  <button className={BOTON_SECUNDARIO}>Reactivar</button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
