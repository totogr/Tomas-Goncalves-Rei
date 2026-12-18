import Link from "next/link";
import { periodoDeLaPantalla } from "@/lib/periodo";
import { SelectorPeriodo } from "@/app/componentes/SelectorPeriodo";
import { CircleCheck, ArrowRight } from "lucide-react";
import {
  contratosSinDeclarar,
  traerEntradaCierre,
  traerPropietarios,
} from "@/lib/db/consultas";
import { agruparPorPropietario } from "@/lib/dominio/agrupar";
import { calcularCierre } from "@/lib/dominio/cierre";
import { NOMBRE_INDICE } from "@/lib/dominio/indices";
import { pesos, nombrePeriodo, fechaLegible, textoIndice } from "@/lib/formato";
import { confirmarCierre, declararFacturacion } from "./acciones";
import {
  BloquePropietario,
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  CAMPO,
  EncabezadoPagina,
  Metrica,
  Panel,
  Th,
  Vacio,
  BOTON_CHICO,
} from "@/app/componentes/ui";
import { CampoMonto } from "@/app/componentes/CampoMonto";

export const dynamic = "force-dynamic";

/*
  Cada tipo de renglon tiene su color. No es decoracion: en una tabla de 20
  liquidaciones, lo que se busca con la vista es la mora, y asi salta sola.
*/
const RENGLON: Record<string, { etiqueta: string; clase: string }> = {
  arreglo: {
    etiqueta: "Arreglo",
    clase: "bg-amber-50 text-amber-800 ring-amber-600/20",
  },
  alquiler: {
    etiqueta: "Alquiler",
    clase: "bg-slate-100 text-slate-600 ring-slate-500/20",
  },
  variable: {
    etiqueta: "Variable",
    clase: "bg-sky-50 text-sky-700 ring-sky-600/20",
  },
  gastos_comunes: {
    etiqueta: "Gastos",
    clase: "bg-blue-50 text-blue-700 ring-blue-600/20",
  },
  mora: { etiqueta: "Mora", clase: "bg-red-50 text-red-700 ring-red-600/20" },
  mora_perdonada: {
    etiqueta: "Perdón",
    clase: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },
};

export default async function CierrePage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; error?: string }>;
}) {
  const { periodo: periodoPedido, error } = await searchParams;
  const periodo = await periodoDeLaPantalla(periodoPedido);

  const [entrada, sinDeclarar, propietarios] = await Promise.all([
    traerEntradaCierre(periodo),
    contratosSinDeclarar(periodo),
    traerPropietarios(),
  ]);
  const resultado = calcularCierre(entrada);

  const nombrePropietario = new Map(propietarios.map((p) => [p.id, p.nombre]));
  const propietarioDe = new Map(entrada.locales.map((l) => [l.id, l.propietarioId]));
  // El cierre es del mes entero: no se filtra por el propietario del menu.
  const bloques = agruparPorPropietario(
    resultado.liquidaciones,
    (l) => propietarioDe.get(l.localId),
    propietarios,
  );
  const sumar = (m: Map<string, number>) => [...m.values()].reduce((s, v) => s + v, 0);
  const totalGastos = sumar(entrada.gastosPorGrupo);
  const totalVacantes = sumar(resultado.gastosVacantesPorGrupo);
  const gruposSinGastos = entrada.grupos.filter(
    (g) => (entrada.gastosPorGrupo.get(g.id) ?? 0) === 0,
  );

  const conMora = resultado.liquidaciones.filter((l) =>
    l.renglones.some((r) => r.tipo === "mora"),
  ).length;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Cierre del período"
        bajada={
          <>
            Vista previa de{" "}
            <strong className="font-semibold text-slate-700">
              {nombrePeriodo(periodo)}
            </strong>
            . Todavía no se guardó nada.
          </>
        }
        acciones={<SelectorPeriodo periodo={periodo} />}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <Metrica
          etiqueta="Liquidaciones"
          valor={String(resultado.liquidaciones.length)}
        />
        <Metrica
          etiqueta="Total a facturar"
          valor={pesos(resultado.totalFacturado)}
          tono="acento"
        />
        {entrada.grupos.length > 0 && (
          <>
            <Metrica etiqueta="Gastos comunes del mes" valor={pesos(totalGastos)} />
            <Metrica
              etiqueta="Gastos de vacías"
              valor={pesos(totalVacantes)}
              nota="a cargo de cada dueño"
              tono="alerta"
            />
          </>
        )}
      </div>

      {conMora > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
            !
          </span>
          <p className="text-sm text-red-900">
            <strong className="font-semibold">
              {conMora} {conMora === 1 ? "propiedad arrastra" : "propiedades arrastran"} deuda
              del período anterior.
            </strong>{" "}
            El interés por mora ya está incluido en su liquidación.
          </p>
        </div>
      )}

      {resultado.indicesFaltantes.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          <p className="font-semibold">Faltan índices para cerrar {nombrePeriodo(periodo)}.</p>
          <ul className="mt-1.5 space-y-1">
            {resultado.indicesFaltantes.map((f) => (
              <li key={`${f.tipo}${f.periodo}`}>
                Falta cargar el {NOMBRE_INDICE[f.tipo]} de {nombrePeriodo(f.periodo)} (lo usa{" "}
                {f.codigos.join(", ")}).{" "}
                <Link href="/parametros#indices" className={`${BOTON_CHICO} ml-1`}>
                  Cargar índice
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-1.5">
            Esas propiedades no están en la tabla de abajo, y el cierre no se puede
            confirmar hasta que estén.
          </p>
        </div>
      )}

      {gruposSinGastos.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          No hay gastos cargados en {nombrePeriodo(periodo)} para{" "}
          {gruposSinGastos.map((g) => g.nombre).join(", ")}. Sus propiedades van a
          salir con gastos comunes en $0.
        </div>
      )}

      {entrada.grupos.length > 0 && (
        <Panel className="p-5">
          <h2 className="text-sm font-semibold text-slate-900">Gastos por grupo</h2>
          <ul className="mt-3 divide-y divide-slate-200 text-sm">
            {entrada.grupos.map((g) => (
              <li key={g.id} className="flex flex-wrap justify-between gap-3 py-2">
                <span className="text-slate-700">
                  {g.nombre}
                  <span className="ml-2 text-xs text-slate-600">
                    {nombrePropietario.get(g.propietarioId) ?? "?"}
                  </span>
                </span>
                <span className="tabular-nums text-slate-900">
                  {pesos(entrada.gastosPorGrupo.get(g.id) ?? 0)}
                  {(resultado.gastosVacantesPorGrupo.get(g.id) ?? 0) > 0 && (
                    <span className="ml-2 text-xs text-amber-700">
                      {pesos(resultado.gastosVacantesPorGrupo.get(g.id) ?? 0)} de vacías
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {sinDeclarar.length > 0 && (
        <Panel className="border-sky-200 bg-sky-50/70 p-5">
          <h2 className="text-sm font-semibold text-sky-900">
            Falta la facturación declarada
          </h2>
          <p className="mt-0.5 text-sm text-sky-800">
            Estas propiedades tienen una parte del alquiler atada a lo que venden. Sin el
            dato, la liquidación sale sin ese renglón.
          </p>
          <div className="mt-4 space-y-2">
            {sinDeclarar.map((c) => (
              <form
                key={c.contratoId}
                action={declararFacturacion}
                className="flex flex-wrap items-center gap-3"
              >
                <input type="hidden" name="contratoId" value={c.contratoId} />
                <input type="hidden" name="periodo" value={periodo} />
                <span className="w-14 font-semibold text-slate-900">
                  {c.codigoLocal}
                </span>
                <CampoMonto
                  name="monto"
                  required
                  placeholder="Facturación del mes"
                  className={`${CAMPO} w-52 text-right`}
                />
                <button className="inline-flex items-center rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-sky-800">
                  Declarar
                </button>
              </form>
            ))}
          </div>
        </Panel>
      )}

      <p className="text-sm text-slate-600">
        El cierre es del mes entero: incluye a todos los propietarios, aunque tengas uno
        elegido en el menú.
      </p>

      {bloques.length === 0 && (
        <Vacio>No hay contratos vigentes en {nombrePeriodo(periodo)}.</Vacio>
      )}

      {bloques.map((b) => (
        <BloquePropietario
          key={b.propietario.id}
          nombre={b.propietario.nombre}
          resumen={`${b.items.length} ${b.items.length === 1 ? "liquidación" : "liquidaciones"} · ${pesos(
            b.items.reduce((s, l) => s + l.total, 0),
          )}`}
        >
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Propiedad</Th>
                <Th>Detalle de la liquidación</Th>
                <Th>Vence</Th>
                <Th alineado="derecha">Total</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {b.items.map((l) => {
                const tieneMora = l.renglones.some((r) => r.tipo === "mora");

                return (
                  <tr
                    key={l.contratoId}
                    className={tieneMora ? "bg-red-50/40" : "hover:bg-slate-50/70"}
                  >
                    {/*
                      Debajo del codigo va el porque del monto: si el alquiler
                      ajusto este mes y de cuanto a cuanto, y si el contrato no
                      cubrio el mes entero. Son las dos condiciones del contrato
                      que mas cambian el total, y sin esto habria que abrir otra
                      pantalla para entender por que este local paga distinto.
                    */}
                    <td className="px-4 py-3.5 align-top font-semibold text-slate-900">
                      {l.codigoLocal}
                      {l.actualizoEstePeriodo && l.alquilerAnterior !== null && (
                        <span className="mt-1 block text-[11px] font-medium whitespace-nowrap text-emerald-700">
                          ajustó{l.indiceDelAjuste && ` por ${textoIndice(l.indiceDelAjuste)}`}:{" "}
                          {pesos(l.alquilerAnterior)} → {pesos(l.alquilerDelPeriodo)}
                        </span>
                      )}
                      {l.esParcial && (
                        <span className="mt-1 block text-[11px] font-medium whitespace-nowrap text-sky-800">
                          {l.diasVigentes} de {l.diasDelPeriodo} días
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <ul className="space-y-1.5">
                        {l.renglones.map((r, i) => {
                          const estilo = RENGLON[r.tipo];
                          return (
                            <li
                              key={i}
                              className="flex items-baseline justify-between gap-6"
                            >
                              <span className="flex items-baseline gap-2">
                                <span
                                  className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${estilo.clase}`}
                                >
                                  {estilo.etiqueta}
                                </span>
                                <span className="text-slate-600">
                                  {r.descripcion}
                                </span>
                              </span>
                              <span className="shrink-0 tabular-nums text-slate-700">
                                {pesos(r.monto)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap text-slate-600">
                      {fechaLegible(l.fechaVencimiento)}
                    </td>
                    <td className="px-4 py-3.5 align-top text-right text-base font-semibold text-slate-900">
                      {pesos(l.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </BloquePropietario>
      ))}

      <Panel className="flex flex-wrap items-center gap-4 p-5">
        <form action={confirmarCierre}>
          <input type="hidden" name="periodo" value={periodo} />
          <button
            className={`${BOTON_PRIMARIO} disabled:cursor-not-allowed disabled:opacity-50`}
            disabled={resultado.indicesFaltantes.length > 0}
          >
            <CircleCheck className="h-4 w-4" aria-hidden />
            Confirmar cierre de {nombrePeriodo(periodo)}
          </button>
        </form>
        <span className="text-sm text-slate-600">
          Si ya se cerró este período, se recalcula: los cobros ya cargados quedan.
        </span>
        {/*
          El paso siguiente del circuito. Confirmar el cierre emite las
          liquidaciones; cobrarlas es otra pantalla, y conviene que se vea que
          es la continuacion de esta y no una seccion suelta.
        */}
        <Link
          href={`/cobranzas?periodo=${periodo}`}
          className={`${BOTON_SECUNDARIO} ml-auto`}
        >
          Ir a cobranzas →
        </Link>
      </Panel>
    </div>
  );
}
