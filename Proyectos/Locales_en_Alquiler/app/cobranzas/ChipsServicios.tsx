import { desmarcarServicioAccion, marcarServicio } from "./acciones";
import type { EstadoServicio, ServicioDelMes } from "@/lib/dominio/servicios";
import { fechaLegible } from "@/lib/formato";
import { CAMPO, BOTON_CHICO } from "@/app/componentes/ui";
import { Undo2 } from "lucide-react";

const TONO: Record<EstadoServicio["tipo"], string> = {
  pago: "border-emerald-200 bg-emerald-50 text-emerald-800",
  pendiente: "border-slate-200 bg-slate-50 text-slate-600",
  debe: "border-red-200 bg-red-50 text-red-800",
};

/** "2026-09-08" -> "08-09": en el chip no entra el anio, y es el del periodo. */
function diaYMes(fecha: string): string {
  return `${fecha.slice(8, 10)}-${fecha.slice(5, 7)}`;
}

function texto(estado: EstadoServicio): string {
  return estado.tipo === "pago" ? `pagó ${diaYMes(estado.fecha)}` : estado.tipo;
}

/*
  Un chip por servicio del mes. Cada uno es un <details>: se abre para marcar
  el comprobante o para desmarcarlo si se marco por error. Sin JavaScript de
  cliente, como la baja de contratos. Se despliega en el flujo de la fila y no
  flotando: la tabla esta en un contenedor con scroll horizontal, que cortaria
  un menu flotante.
*/
export function ChipsServicios({
  servicios,
  periodo,
  hoy,
}: {
  servicios: ServicioDelMes[];
  periodo: string;
  hoy: string;
}) {
  if (servicios.length === 0) return <span className="text-slate-500">—</span>;

  return (
    <div className="flex flex-wrap items-start gap-1.5">
      {servicios.map(({ servicio, estado }) => (
        <details key={servicio.id} className="group">
          <summary
            className={`cursor-pointer list-none rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONO[estado.tipo]}`}
          >
            {servicio.nombre} · {texto(estado)}
          </summary>
          <div className="mt-1.5 w-56 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            {estado.tipo === "pago" ? (
              <form action={desmarcarServicioAccion}>
                <input type="hidden" name="servicioId" value={servicio.id} />
                <input type="hidden" name="periodo" value={periodo} />
                <p className="text-xs text-slate-600">
                  Trajo el comprobante de {servicio.nombre} el {fechaLegible(estado.fecha)}.
                </p>
                <button className={`${BOTON_CHICO} mt-2`}>
                  <Undo2 className="h-3.5 w-3.5" aria-hidden />
                  Desmarcar
                </button>
              </form>
            ) : (
              <form action={marcarServicio} className="space-y-2">
                <input type="hidden" name="servicioId" value={servicio.id} />
                <input type="hidden" name="periodo" value={periodo} />
                <label className="block text-xs text-slate-600">
                  Fecha del comprobante
                  <input
                    type="date"
                    name="fecha"
                    required
                    defaultValue={hoy}
                    max={hoy}
                    className={`${CAMPO} mt-1 w-full px-2 py-1`}
                  />
                </label>
                <button className="w-full rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-slate-700">
                  Pagó
                </button>
              </form>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
