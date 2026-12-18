import { darDeBajaContrato } from "./acciones";
import { CAMPO, BOTON_CHICO_ALERTA } from "@/app/componentes/ui";
import { diaAnterior, fechaLegible } from "@/lib/dominio/periodos";
import { bajaProgramada, estadoContrato } from "@/lib/dominio/estadoContrato";
import type { Contrato } from "@/lib/dominio/tipos";
import { CalendarX } from "lucide-react";

/*
  Baja anticipada, desplegable dentro de la fila del contrato.

  Va en un <details> y no en un modal a proposito: no necesita JavaScript, no
  saca al usuario de la tabla y deja ver el resto de los contratos mientras se
  decide. Para una accion que se usa dos veces al anio, es suficiente.

  El texto de adentro no es relleno. Dar de baja no borra el contrato ni sus
  liquidaciones: adelanta la fecha de fin, y el mes en que cae se cobra
  prorrateado. Quien aprieta el boton tiene que saber eso antes.
*/
export function BajaContrato({
  contrato,
  codigoLocal,
  periodo,
  hoy,
}: {
  contrato: Contrato;
  codigoLocal: string;
  /** El mes que se esta mirando, para volver a el despues de la baja. */
  periodo: string;
  /** Fecha de hoy, para saber si el contrato ya termino. */
  hoy: string;
}) {
  const estado = estadoContrato(contrato, hoy);
  if (estado === "dado_de_baja" || estado === "finalizado") {
    return (
      <span className="text-xs text-slate-500">
        {estado === "dado_de_baja" ? "dado de baja" : "finalizado"}
      </span>
    );
  }

  // Una baja ya cargada se puede adelantar otra vez, pero se avisa que existe.
  const baja = bajaProgramada(contrato, hoy);

  return (
    <details className="group">
      <summary className={`${BOTON_CHICO_ALERTA} cursor-pointer list-none`}>
        <CalendarX className="h-3.5 w-3.5" aria-hidden />
        {baja ? `Baja el ${fechaLegible(baja)} · adelantar` : "Dar de baja"}
      </summary>

      <form
        action={darDeBajaContrato}
        className="mt-3 w-64 rounded-lg border border-amber-200 bg-amber-50 p-3"
      >
        <input type="hidden" name="contratoId" value={contrato.id} />
        <input type="hidden" name="periodo" value={periodo} />

        <p className="text-xs leading-relaxed text-amber-900">
          Último día de vigencia de <strong>{codigoLocal}</strong>. El mes en que
          caiga se liquida prorrateado por los días que estuvo.
        </p>

        <input
          type="date"
          name="fechaFin"
          required
          min={contrato.fechaInicio.slice(0, 10)}
          /*
            Un dia menos que el fin pactado: elegir el fin no es dar de baja, y
            el calendario no deberia ofrecer una fecha que el servidor rebota.
          */
          max={diaAnterior(contrato.fechaFin)}
          defaultValue=""
          className={`${CAMPO} mt-2.5 w-full`}
        />

        <button className="mt-2.5 w-full rounded-lg bg-amber-700 px-3 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-amber-800">
          Confirmar baja
        </button>
      </form>
    </details>
  );
}
