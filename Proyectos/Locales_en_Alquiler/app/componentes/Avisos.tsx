import Link from "next/link";
import type { Alerta } from "@/lib/dominio/alertas";
import type { AlertaResuelta } from "@/lib/db/consultas";
import { pesos, nombrePeriodo, fechaLegible } from "@/lib/formato";
import { NOMBRE_INDICE } from "@/lib/dominio/indices";
import { reabrir, resolver } from "@/app/acciones";
import { CAMPO, Panel, BOTON_CHICO } from "@/app/componentes/ui";
import { ArrowRight, RotateCcw } from "lucide-react";
import type { Envio } from "@/lib/mensajesDeAvisos";
import type { MensajeMandado } from "@/lib/mensajes";
import { MandarMensaje } from "@/app/componentes/MandarMensaje";

const COLOR: Record<Alerta["tipo"], string> = {
  deuda: "bg-red-500",
  servicio: "bg-red-300",
  vence: "bg-amber-500",
  salida: "bg-amber-300",
  ajuste: "bg-sky-500",
  facturacion: "bg-slate-400",
};

// Que significa cada color. Mismo orden de gravedad con el que se listan.
const REFERENCIA: { tipo: Alerta["tipo"]; texto: string }[] = [
  { tipo: "deuda", texto: "Deuda vencida" },
  { tipo: "servicio", texto: "Servicio sin comprobante" },
  { tipo: "vence", texto: "Contrato por vencer" },
  { tipo: "salida", texto: "Falta liquidar el depósito" },
  { tipo: "ajuste", texto: "Ajuste de alquiler" },
  { tipo: "facturacion", texto: "Falta declarar facturación" },
];

function describir(
  a: Alerta,
): { titulo: string; detalle: string; href: string; accion: string } {
  switch (a.tipo) {
    case "deuda":
      return {
        titulo: `${a.codigoLocal} debe ${pesos(a.saldo)} de ${nombrePeriodo(a.periodo)}`,
        detalle: `Venció el ${fechaLegible(a.fechaVencimiento)} · hace ${a.diasDeAtraso} días`,
        href: `/propiedades/${a.codigoLocal}`,
        accion: "Ver historial",
      };
    case "servicio":
      return {
        titulo: `${a.codigoLocal} · ${a.nombre} de ${nombrePeriodo(a.periodo)} impago`,
        detalle: "El inquilino todavía no trajo el comprobante. El alquiler se cobra aparte.",
        href: `/cobranzas?periodo=${a.periodo}`,
        accion: "Ver cobranzas",
      };
    case "salida":
      return {
        titulo: `El contrato de ${a.codigoLocal} terminó el ${fechaLegible(a.fechaFin)} y falta liquidar el depósito`,
        detalle: "Cubrir lo que deba, descontar los daños y devolver el resto",
        href: `/contratos/${a.contratoId}/salida`,
        accion: "Liquidar salida",
      };
    case "vence":
      return {
        titulo: `El contrato de ${a.codigoLocal} termina el ${fechaLegible(a.fechaFin)}`,
        detalle: `Faltan ${a.diasRestantes} días: renovarlo o buscar inquilino`,
        href: `/contratos/nuevo?renovar=${a.contratoId}`,
        accion: "Renovar",
      };
    case "ajuste": {
      const como = a.indice ? ` por ${NOMBRE_INDICE[a.indice]}` : "";
      const titulo = `${a.codigoLocal} ajusta${como} en ${nombrePeriodo(a.periodo)}`;
      if (a.falta || a.alquilerActual === null || a.alquilerNuevo === null) {
        return {
          titulo,
          detalle: a.falta
            ? `Falta cargar el ${NOMBRE_INDICE[a.falta.tipo]} de ${nombrePeriodo(a.falta.periodo)} para saber cuánto`
            : "Falta un índice para saber cuánto",
          href: "/parametros#indices",
          accion: "Cargar índice",
        };
      }
      return {
        titulo,
        detalle: `Pasa de ${pesos(a.alquilerActual)} a ${pesos(a.alquilerNuevo)}: avisarle al inquilino`,
        href: `/contratos?periodo=${a.periodo}`,
        accion: "Ver contratos",
      };
    }
    case "facturacion":
      return {
        titulo: `${a.codigoLocal} no declaró la facturación de ${nombrePeriodo(a.periodo)}`,
        detalle: "Hace falta para liquidar la parte variable del alquiler",
        href: `/cierre?periodo=${a.periodo}`,
        accion: "Ir al cierre",
      };
  }
}

export function Avisos({
  pendientes,
  resueltas,
  envios,
  mandados,
}: {
  pendientes: Alerta[];
  resueltas: { alerta: Alerta; resuelta: AlertaResuelta }[];
  envios: Map<string, Envio>;
  mandados: Map<string, MensajeMandado>;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-xs font-medium text-slate-600">Referencia:</span>
        {REFERENCIA.map((r) => (
          <span key={r.tipo} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${COLOR[r.tipo]}`}
              aria-hidden
            />
            {r.texto}
          </span>
        ))}
      </div>

      <Panel className="divide-y divide-slate-200">
        {pendientes.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-600">
            Todo en orden: no hay avisos pendientes.
          </p>
        ) : (
          pendientes.map((a) => {
            const d = describir(a);
            const envio = envios.get(a.clave);
            return (
              <div
                key={a.clave}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${COLOR[a.tipo]}`}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{d.titulo}</p>
                  <p className="text-sm text-slate-600">{d.detalle}</p>
                </div>
                <Link href={d.href} className={BOTON_CHICO}>
                  {d.accion}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                {envio && (
                  <MandarMensaje
                    chico
                    clave={envio.clave}
                    mensaje={envio.mensaje}
                    telefono={envio.telefono}
                    email={envio.email}
                    ultimo={mandados.get(envio.clave) ?? null}
                  />
                )}
                <form action={resolver} className="flex items-center gap-2">
                  <input type="hidden" name="clave" value={a.clave} />
                  <input
                    name="nota"
                    placeholder="Nota (opcional)"
                    maxLength={200}
                    className={`${CAMPO} w-44 px-2 py-1 text-xs`}
                  />
                  <button className={BOTON_CHICO}>
                    Marcar resuelta
                  </button>
                </form>
              </div>
            );
          })
        )}
      </Panel>

      {resueltas.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm text-slate-600 hover:text-slate-700">
            Resueltas ({resueltas.length})
          </summary>
          <Panel className="mt-2 divide-y divide-slate-200">
            {resueltas.map(({ alerta, resuelta }) => (
              <div
                key={alerta.clave}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-600 line-through">
                    {describir(alerta).titulo}
                  </p>
                  <p className="text-xs text-slate-600">
                    Resuelta el {fechaLegible(resuelta.resueltaEl)}
                    {resuelta.nota && ` · ${resuelta.nota}`}
                  </p>
                </div>
                <form action={reabrir}>
                  <input type="hidden" name="clave" value={alerta.clave} />
                  <button className={BOTON_CHICO}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Reabrir
                  </button>
                </form>
              </div>
            ))}
          </Panel>
        </details>
      )}
    </section>
  );
}
