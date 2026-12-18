import Link from "next/link";
import { Search } from "lucide-react";
import { traerContratos, traerDeudas, traerLocales, traerLocatarios, traerPropietarios } from "@/lib/db/consultas";
import { buscarInquilinos, listarInquilinos } from "@/lib/dominio/inquilinos";
import { filtroPropietario } from "@/lib/filtro";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { fechaLegible, pesos } from "@/lib/formato";
import {
  BOTON_SECUNDARIO,
  CAMPO,
  EncabezadoPagina,
  FILA_CON_LINK,
  LINK_DE_FILA,
  Panel,
  Th,
  Vacio,
} from "@/app/componentes/ui";

export const dynamic = "force-dynamic";

/*
  Los inquilinos, para el que cobra: busca a la persona que tiene enfrente y
  entra a su ficha a ver lo que debe y registrar el pago.
*/
export default async function InquilinosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const [locatarios, todosContratos, locales, deudas, propietarios] = await Promise.all([
    traerLocatarios(),
    traerContratos(),
    traerLocales(),
    traerDeudas(),
    traerPropietarios(),
  ]);

  // Con un propietario elegido en el menu, solo los inquilinos de sus propiedades.
  const filtro = await filtroPropietario(propietarios);
  const suyas = new Set(locales.filter((l) => !filtro || l.propietarioId === filtro).map((l) => l.id));
  const contratos = todosContratos.filter((c) => suyas.has(c.localId));
  const conContrato = new Set(contratos.map((c) => c.locatarioId));

  const { activos, anteriores } = listarInquilinos({
    locatarios: filtro ? locatarios.filter((t) => conContrato.has(t.id)) : locatarios,
    contratos,
    locales,
    deudas,
    hoy: hoyArgentina(),
  });
  const encontrados = buscarInquilinos(activos, q);
  const anterioresEncontrados = buscarInquilinos(anteriores, q);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Inquilinos"
        bajada="Quienes alquilan tus propiedades. Entrá a uno para ver lo que debe y registrar su pago."
      />

      <form method="get" className="flex flex-wrap items-center gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Nombre, CUIT o propiedad (D-02)"
          aria-label="Buscar inquilino"
          className={`${CAMPO} w-72`}
        />
        <button className={BOTON_SECUNDARIO}>
          <Search className="h-4 w-4" aria-hidden />
          Buscar
        </button>
        {q && (
          <Link href="/inquilinos" className="text-sm font-medium text-blue-700 hover:underline">
            Ver todos
          </Link>
        )}
      </form>

      {encontrados.length === 0 ? (
        <Vacio>
          {q ? `No hay inquilinos que coincidan con «${q}».` : "Todavía no hay inquilinos con contrato."}
        </Vacio>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Inquilino</Th>
                <Th>Propiedades</Th>
                <Th>Teléfono</Th>
                <Th alineado="derecha">Debe</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {encontrados.map((f) => (
                <tr key={f.locatario.id} className={FILA_CON_LINK}>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    <Link href={`/inquilinos/${f.locatario.id}`} className={LINK_DE_FILA}>
                      {f.locatario.razonSocial}
                    </Link>
                    {f.locatario.cuit && (
                      <span className="mt-0.5 block text-[11px] font-normal text-slate-600">
                        CUIT {f.locatario.cuit}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{f.propiedades.join(", ")}</td>
                  <td className="px-4 py-3.5 text-slate-600">{f.locatario.telefono || "—"}</td>
                  <td className="px-4 py-3.5 text-right">
                    {f.deuda > 0 ? (
                      <span className="font-semibold text-red-700">{pesos(f.deuda)}</span>
                    ) : (
                      <span className="text-emerald-700">al día</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      {anterioresEncontrados.length > 0 && (
        <details className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">
            Anteriores ({anterioresEncontrados.length})
          </summary>
          <p className="mt-2 text-xs text-slate-600">
            Ya no tienen contrato. Si quedaron debiendo, se les sigue pudiendo cobrar desde su ficha.
          </p>
          <ul className="mt-3 divide-y divide-slate-200 text-sm">
            {anterioresEncontrados.map((f) => (
              <li key={f.locatario.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <span>
                  <Link href={`/inquilinos/${f.locatario.id}`} className="font-medium text-slate-900 hover:underline">
                    {f.locatario.razonSocial}
                  </Link>
                  {f.ultimo && (
                    <span className="ml-2 text-xs text-slate-600">
                      {f.ultimo.codigoLocal} hasta el {fechaLegible(f.ultimo.fechaFin)}
                    </span>
                  )}
                </span>
                {f.deuda > 0 && <span className="font-semibold text-red-700">debe {pesos(f.deuda)}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
