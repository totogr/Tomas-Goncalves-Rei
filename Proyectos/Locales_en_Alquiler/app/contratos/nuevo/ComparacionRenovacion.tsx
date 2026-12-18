import { ArrowRight } from "lucide-react";
import { fechaLegible, pesos, porcentaje } from "@/lib/formato";

export type DatosRenovacion = {
  codigoLocal: string;
  inquilino: string;
  desde: string;
  hasta: string;
  /** El alquiler de su ultimo mes. */
  alquiler: number;
};

/*
  Arriba del formulario de renovar: el contrato que termina y el que se esta
  cargando, lado a lado. Sin esto la pantalla es igual a la de editar, y no se
  ve que se crea un contrato nuevo y no se corrige el actual.
*/
export function ComparacionRenovacion({
  actual,
  inquilinoNuevo,
  desde,
  hasta,
  alquiler,
}: {
  actual: DatosRenovacion;
  /** Lo que se va cargando en el formulario. */
  inquilinoNuevo: string;
  desde: string;
  hasta: string;
  alquiler: string;
}) {
  const nuevo = Number(alquiler);
  const hayNuevo = alquiler !== "" && Number.isFinite(nuevo) && nuevo > 0;
  const cambio = hayNuevo && actual.alquiler > 0 ? nuevo / actual.alquiler - 1 : null;

  return (
    <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
      <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
        <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">Contrato actual</p>
        <p className="mt-1.5 font-semibold text-slate-900">
          {actual.inquilino} · {actual.codigoLocal}
        </p>
        <p className="text-sm text-slate-600">
          del {fechaLegible(actual.desde)} al {fechaLegible(actual.hasta)}
        </p>
        <p className="mt-1 text-sm text-slate-800">{pesos(actual.alquiler)} por mes</p>
      </div>
      <ArrowRight className="mx-auto h-6 w-6 rotate-90 text-blue-600 md:rotate-0" aria-hidden />
      <div className="rounded-xl border border-blue-300 bg-blue-50 p-4">
        <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">Contrato nuevo</p>
        <p className="mt-1.5 font-semibold text-slate-900">
          {inquilinoNuevo || "—"} · {actual.codigoLocal}
        </p>
        <p className="text-sm text-slate-600">
          desde el {fechaLegible(desde)} hasta {hasta ? `el ${fechaLegible(hasta)}` : "—"}
        </p>
        <p className="mt-1 text-sm text-slate-800">
          {hayNuevo ? `${pesos(nuevo)} por mes` : "— por mes"}
          {cambio !== null && cambio !== 0 && (
            <span className={`ml-2 font-medium ${cambio > 0 ? "text-emerald-700" : "text-rose-700"}`}>
              {cambio > 0 ? "+" : ""}
              {porcentaje(cambio)}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
