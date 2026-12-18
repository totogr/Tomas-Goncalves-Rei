import { Trash2, Wrench } from "lucide-react";
import type { Arreglo } from "@/lib/dominio/arreglos";
import { fechaLegible, nombrePeriodo, pesos } from "@/lib/formato";
import { CampoMonto } from "@/app/componentes/CampoMonto";
import { Badge, BOTON_CHICO, BOTON_PRIMARIO, CAMPO, ETIQUETA, Panel } from "@/app/componentes/ui";
import { borrarArregloAccion, cargarArreglo } from "./acciones";

/*
  Arreglos de la propiedad. El inquilino los paga y se le descuentan del
  alquiler [E2, 06:53], o los paga la administracion y se descuentan de la
  rendicion del dueño.
*/
export function Arreglos({
  localId,
  codigo,
  arreglos,
  hoy,
  mes,
  error,
  aviso,
}: {
  localId: string;
  codigo: string;
  arreglos: Arreglo[];
  hoy: string;
  mes: string;
  error?: string;
  aviso?: string;
}) {
  return (
    <section id="arreglos" className="scroll-mt-6 space-y-3">
      <h2 className="text-xs font-semibold tracking-widest text-slate-600 uppercase">Arreglos</h2>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">{error}</div>}
      {aviso && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{aviso}</div>
      )}

      <Panel className="divide-y divide-slate-200">
        {arreglos.length === 0 ? (
          <p className="px-5 py-4 text-sm text-slate-600">No hay arreglos cargados.</p>
        ) : (
          arreglos.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm">
              <span className="w-24 text-slate-600">{fechaLegible(a.fecha)}</span>
              <span className="min-w-0 flex-1 font-medium text-slate-900">{a.descripcion}</span>
              <Badge tono={a.pagadoPor === "inquilino" ? "celeste" : "gris"}>
                {a.pagadoPor === "inquilino" ? "lo pagó el inquilino" : "lo pagó la administración"}
              </Badge>
              <span className="text-slate-600">se descuenta en {nombrePeriodo(a.periodo)}</span>
              <span className="w-32 text-right font-semibold tabular-nums">{pesos(a.monto)}</span>
              <form action={borrarArregloAccion}>
                <input type="hidden" name="codigo" value={codigo} />
                <input type="hidden" name="localId" value={localId} />
                <input type="hidden" name="arregloId" value={a.id} />
                <button className={BOTON_CHICO} aria-label={`Borrar el arreglo ${a.descripcion}`}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                </button>
              </form>
            </div>
          ))
        )}
      </Panel>

      <details className="group">
        <summary className={`${BOTON_CHICO} cursor-pointer list-none`}>
          <Wrench className="h-3.5 w-3.5" aria-hidden />
          Cargar un arreglo
        </summary>
        <Panel className="mt-3 p-5">
          <form action={cargarArreglo} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="codigo" value={codigo} />
            <input type="hidden" name="localId" value={localId} />
            <label className="text-sm sm:col-span-2">
              <span className={ETIQUETA}>Qué se arregló</span>
              <input name="descripcion" required maxLength={120} placeholder="Termotanque" className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Cuánto costó</span>
              <CampoMonto name="monto" required placeholder="50.000" className={`${CAMPO} w-full text-right`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Cuándo se hizo</span>
              <input type="date" name="fecha" defaultValue={hoy} max={hoy} className={`${CAMPO} w-full`} />
            </label>
            <fieldset className="text-sm">
              <legend className={ETIQUETA}>Quién lo pagó</legend>
              <label className="mr-4 inline-flex items-center gap-2">
                <input type="radio" name="pagadoPor" value="inquilino" defaultChecked /> El inquilino
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="pagadoPor" value="administracion" /> La administración
              </label>
            </fieldset>
            <label className="text-sm">
              <span className={ETIQUETA}>En qué mes se descuenta</span>
              <input type="month" name="periodo" defaultValue={mes} className={`${CAMPO} w-full`} />
            </label>
            <p className="text-xs text-slate-600 sm:col-span-2">
              Si lo pagó el inquilino, se le descuenta del alquiler de ese mes y el dueño lo absorbe en su
              rendición. Si lo pagó la administración, se descuenta de la rendición del dueño.
            </p>
            <div className="sm:col-span-2">
              <button className={BOTON_PRIMARIO}>Cargar el arreglo</button>
            </div>
          </form>
        </Panel>
      </details>
    </section>
  );
}
