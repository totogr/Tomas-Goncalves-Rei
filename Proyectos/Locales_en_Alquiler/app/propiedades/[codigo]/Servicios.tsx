import { agregarServicioAccion, quitarServicioAccion } from "./acciones";
import { MESES_SERVICIO, servicioActivo } from "@/lib/dominio/servicios";
import type { Servicio } from "@/lib/dominio/tipos";
import { nombrePeriodo } from "@/lib/formato";
import { BOTON_PRIMARIO, CAMPO, ETIQUETA, Panel, BOTON_CHICO_ALERTA } from "@/app/componentes/ui";
import { EyeOff } from "lucide-react";

/*
  Los servicios que el inquilino de esta propiedad paga directo. Se cargan
  una vez aca y se marcan cada mes en Cobranzas. Dejar de controlar uno no lo
  borra: los meses ya marcados lo siguen mostrando.
*/
export function ServiciosPropiedad({
  localId,
  codigo,
  servicios,
  mes,
  error,
  aviso,
}: {
  localId: string;
  codigo: string;
  servicios: Servicio[];
  /** Mes actual: desde cuando se agrega o se deja de controlar. */
  mes: string;
  error?: string;
  aviso?: string;
}) {
  const activos = servicios
    .filter((s) => servicioActivo(s, mes))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));

  return (
    <section id="servicios" className="scroll-mt-6 space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Servicios a controlar</h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Los que el inquilino paga directo. No se cobran ni se reparten: cada mes, en
          Cobranzas, se marca si trajo el comprobante.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}
      {aviso && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {aviso}
        </div>
      )}

      <Panel className="divide-y divide-slate-200">
        {activos.length === 0 ? (
          <p className="px-5 py-4 text-sm text-slate-600">
            No se controla ningún servicio. Si el inquilino paga directo la luz, el gas o
            las expensas, cargalos para marcar cada mes si trajo el comprobante.
          </p>
        ) : (
          activos.map((s) => (
            <div key={s.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900">{s.nombre}</p>
                <p className="text-xs text-slate-600">
                  {MESES_SERVICIO[s.meses]} · desde {nombrePeriodo(s.desde)}
                </p>
              </div>
              <details className="group">
                <summary className={`${BOTON_CHICO_ALERTA} cursor-pointer list-none`}>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden />
                  Dejar de controlar
                </summary>
                <form
                  action={quitarServicioAccion}
                  className="mt-2 w-64 rounded-lg border border-amber-200 bg-amber-50 p-3"
                >
                  <input type="hidden" name="servicioId" value={s.id} />
                  <input type="hidden" name="codigo" value={codigo} />
                  <input type="hidden" name="nombre" value={s.nombre} />
                  <p className="text-xs leading-relaxed text-amber-900">
                    Desde {nombrePeriodo(mes)}, {s.nombre} deja de aparecer en Cobranzas. Lo
                    ya marcado queda en los meses anteriores.
                  </p>
                  <button className="mt-2.5 w-full rounded-lg bg-amber-700 px-3 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-amber-800">
                    Dejar de controlar {s.nombre}
                  </button>
                </form>
              </details>
            </div>
          ))
        )}

        <form action={agregarServicioAccion} className="flex flex-wrap items-end gap-3 px-5 py-4">
          <input type="hidden" name="localId" value={localId} />
          <input type="hidden" name="codigo" value={codigo} />
          <label className="text-sm">
            <span className={ETIQUETA}>Servicio</span>
            <input name="nombre" required maxLength={40} placeholder="Luz" className={CAMPO} />
          </label>
          <label className="text-sm">
            <span className={ETIQUETA}>Cada cuánto viene</span>
            <select name="meses" defaultValue="todos" className={CAMPO}>
              {Object.entries(MESES_SERVICIO).map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </label>
          <button className={BOTON_PRIMARIO}>Agregar</button>
        </form>
      </Panel>
    </section>
  );
}
