import { traerFirmaMensajes, traerIndices, traerParametros } from "@/lib/db/consultas";
import { guardarIndiceAccion, guardarParametros } from "./acciones";
import { mesActual } from "@/lib/reloj";
import { sumarMeses } from "@/lib/dominio/periodos";
import { nombrePeriodo } from "@/lib/formato";
import {
  BOTON_PRIMARIO,
  CAMPO,
  ETIQUETA,
  EncabezadoPagina,
  Panel,
  Th,
} from "@/app/componentes/ui";

export const dynamic = "force-dynamic";

export default async function ParametrosPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; indice?: string }>;
}) {
  const { error, indice } = await searchParams;
  const [p, indices, firma] = await Promise.all([traerParametros(), traerIndices(), traerFirmaMensajes()]);
  const actual = mesActual();
  // Los ultimos 12 meses, del mas nuevo al mas viejo.
  const meses = Array.from({ length: 12 }, (_, i) => sumarMeses(actual, -i));
  const numero = (valor: number | undefined) =>
    valor === undefined
      ? "—"
      : valor.toLocaleString("es-AR", { maximumFractionDigits: 4 });

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Parámetros"
        bajada="La base de la comisión y los valores de los índices IPC e ICL."
      />

      <form action={guardarParametros} className="space-y-4">
        <Campo
          numero="1"
          titulo="Base de la comisión"
          descripcion="Sobre qué se calcula la comisión del administrador: lo que pagaron los inquilinos en el mes, o todo lo que se les facturó aunque no lo hayan pagado."
        >
          {/* La key lo vuelve a montar con lo guardado: despues de la accion,
              React reinicia el formulario y un select sin key vuelve a la
              opcion con la que se monto. */}
          <select
            key={p.baseComision}
            name="base_comision"
            defaultValue={p.baseComision}
            className={CAMPO}
          >
            <option value="cobrado">Sobre lo cobrado</option>
            <option value="facturado">Sobre lo facturado</option>
          </select>
        </Campo>

        <Campo
          numero="2"
          titulo="Firma de los mensajes"
          descripcion="Va al pie de los mensajes de WhatsApp y mail. Por ejemplo: Administración Pérez · 11 2345 6789. Si la dejás vacía, los mensajes salen sin firma."
        >
          <input
            key={firma}
            name="firma_mensajes"
            defaultValue={firma}
            maxLength={120}
            className={`${CAMPO} w-full max-w-md`}
          />
        </Campo>

        <div className="flex items-center gap-4 pt-1">
          <button className={BOTON_PRIMARIO}>Guardar parámetros</button>
          <span className="text-sm text-slate-600">
            Se aplican al próximo cálculo del cierre y de la rendición.
          </span>
        </div>
      </form>

      <section id="indices" className="scroll-mt-6 space-y-4 pt-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Índices</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">
            Cargá el valor de cada mes del IPC y del ICL. Los contratos que se
            actualizan por índice comparan el valor de dos meses antes del ajuste con el
            de dos meses antes de su mes de referencia. Si falta un valor, el cierre lo
            avisa y no se puede confirmar hasta cargarlo.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {error}
          </div>
        )}
        {indice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Se guardó el {indice}.
          </div>
        )}

        <Panel className="p-5">
          <form action={guardarIndiceAccion} className="flex flex-wrap items-end gap-3">
            <label className="text-sm">
              <span className={ETIQUETA}>Índice</span>
              <select name="tipo" defaultValue="ipc" className={CAMPO}>
                <option value="ipc">IPC</option>
                <option value="icl">ICL</option>
              </select>
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Mes</span>
              <input
                type="month"
                name="periodo"
                required
                defaultValue={sumarMeses(actual, -1)}
                className={CAMPO}
              />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Valor</span>
              <input
                name="valor"
                type="number"
                step="0.0001"
                min="0"
                required
                className={`${CAMPO} w-40 text-right`}
              />
            </label>
            <button className={BOTON_PRIMARIO}>Guardar índice</button>
          </form>
          <p className="mt-2 text-xs text-slate-600">
            El número del índice, no la variación. Si ese mes ya tenía valor, se corrige.
          </p>
        </Panel>

        <Panel className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Mes</Th>
                <Th alineado="derecha">IPC</Th>
                <Th alineado="derecha">ICL</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {meses.map((m) => (
                <tr key={m}>
                  <td className="px-4 py-2.5 text-slate-700">{nombrePeriodo(m)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">
                    {numero(indices.ipc.get(m))}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">
                    {numero(indices.icl.get(m))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </section>
    </div>
  );
}

function Campo({
  numero,
  titulo,
  descripcion,
  children,
}: {
  numero: string;
  titulo: string;
  descripcion: string;
  children: React.ReactNode;
}) {
  return (
    <Panel className="flex flex-wrap items-start gap-4 p-5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
        {numero}
      </span>
      <div className="min-w-64 flex-1">
        <h2 className="font-medium text-slate-900">{titulo}</h2>
        <p className="mt-0.5 text-sm text-slate-600">{descripcion}</p>
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </Panel>
  );
}
