import Link from "next/link";
import type { ReactNode } from "react";
import { FilePlus, Pencil, RefreshCw } from "lucide-react";
import {
  alquilerVigente,
  indiceDelAjuste,
  proximaActualizacion,
} from "@/lib/dominio/actualizacion";
import {
  bajaProgramada,
  contratoDelDia,
  contratoSiguiente,
  puedeRenovarse,
} from "@/lib/dominio/estadoContrato";
import { NOMBRE_INDICE } from "@/lib/dominio/indices";
import type { Contrato, Indices, Local, Locatario } from "@/lib/dominio/tipos";
import { fechaLegible, nombrePeriodo, pesos, porcentaje, textoIndice } from "@/lib/formato";
import { BOTON_CHICO, BOTON_PRIMARIO, Panel } from "@/app/componentes/ui";
import { BajaContrato } from "@/app/contratos/BajaContrato";

function comoAumenta(c: Contrato): string {
  if (c.actualizacionPeriodicidadMeses === 0) return "No se actualiza";
  const cuanto =
    c.actualizacionTipo === "fijo" ? porcentaje(c.actualizacionPorcentaje) : NOMBRE_INDICE[c.actualizacionTipo];
  return `${cuanto} cada ${c.actualizacionPeriodicidadMeses} meses`;
}

function mora(c: Contrato): string {
  if (c.moraTipo === "ninguna") return "Sin mora";
  return c.moraTipo === "diaria"
    ? `${porcentaje(c.moraTasa)} por día de atraso`
    : `${porcentaje(c.moraTasa)} por mes sobre lo impago`;
}

function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wide text-slate-600 uppercase">{etiqueta}</dt>
      <dd className="mt-0.5 text-sm text-slate-900">{children}</dd>
    </div>
  );
}

/*
  El contrato que rige hoy, con todas sus condiciones a la vista. Antes habia
  que ir a Contratos y leer una fila para saber cuanto paga y cuando aumenta.
*/
export function ContratoVigente({
  local,
  contratos,
  locatarios,
  indices,
  hoy,
  periodo,
}: {
  local: Local;
  contratos: Contrato[];
  locatarios: Locatario[];
  indices: Indices;
  hoy: string;
  /** El mes actual. */
  periodo: string;
}) {
  const c = contratoDelDia(local.id, contratos, hoy);
  const sigue = contratoSiguiente(local.id, contratos, hoy);
  const nombreDe = (id: string) => locatarios.find((t) => t.id === id);

  const lineaSigue = sigue && (
    <p className="mt-3 text-sm text-slate-700">
      Sigue: desde el {fechaLegible(sigue.fechaInicio)} con {nombreDe(sigue.locatarioId)?.razonSocial ?? "?"}.
    </p>
  );

  if (!c) {
    return (
      <Panel className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-amber-800">Vacía hoy</p>
          <Link href={`/contratos/nuevo?desde=${hoy}`} className={BOTON_PRIMARIO}>
            <FilePlus className="h-4 w-4" aria-hidden />
            Nuevo contrato
          </Link>
        </div>
        {lineaSigue}
      </Panel>
    );
  }

  const inquilino = nombreDe(c.locatarioId);
  const alquiler = alquilerVigente(c, periodo, indices).monto;
  const proxima = proximaActualizacion(c, periodo, indices);
  const indiceProximo = proxima && !proxima.falta ? indiceDelAjuste(c, proxima.periodo) : null;
  const baja = bajaProgramada(c, hoy);

  return (
    <Panel className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Contrato vigente</h2>
          <p className="mt-0.5 text-sm text-slate-700">
            <Link href={`/inquilinos/${c.locatarioId}`} className="font-semibold text-slate-900 hover:underline">
              {inquilino?.razonSocial ?? "?"}
            </Link>
            {inquilino?.telefono ? ` · ${inquilino.telefono}` : ""}
            {inquilino?.email ? ` · ${inquilino.email}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <Link href={`/contratos/${c.id}/editar`} className={BOTON_CHICO}>
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            Editar
          </Link>
          {puedeRenovarse(c, contratos, hoy) && (
            <Link href={`/contratos/nuevo?renovar=${c.id}`} className={BOTON_CHICO}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden />
              Renovar
            </Link>
          )}
          <BajaContrato contrato={c} codigoLocal={local.codigo} periodo={periodo} hoy={hoy} />
        </div>
      </div>

      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <Dato etiqueta="Vigencia">
          del {fechaLegible(c.fechaInicio)} al {fechaLegible(c.fechaFin)}
          {baja && <span className="block text-xs text-amber-800">baja programada el {fechaLegible(baja)}</span>}
        </Dato>
        <Dato etiqueta="Alquiler este mes">
          {alquiler !== null ? pesos(alquiler) : "falta un índice"}
          <span className="block text-xs text-slate-600">
            base {pesos(c.alquilerBase)}
            {alquiler !== null && alquiler > c.alquilerBase && ` · +${porcentaje(alquiler / c.alquilerBase - 1)}`}
          </span>
        </Dato>
        <Dato etiqueta="Cómo aumenta">
          {comoAumenta(c)}
          {proxima && (
            <span className="block text-xs text-slate-600">
              próximo: {nombrePeriodo(proxima.periodo)} ·{" "}
              {proxima.falta
                ? `falta el ${textoIndice(proxima.falta)}`
                : `${indiceProximo ? `por ${textoIndice(indiceProximo)} · ` : ""}${pesos(proxima.alquilerNuevo ?? 0)}`}
            </span>
          )}
        </Dato>
        <Dato etiqueta="Vence">el día {c.diaVencimiento} de cada mes</Dato>
        <Dato etiqueta="Mora">{mora(c)}</Dato>
        <Dato etiqueta="Depósito">
          {(c.depositoMonto ?? 0) > 0
            ? `${pesos(c.depositoMonto ?? 0)}${c.depositoRecibidoEl ? `, recibido el ${fechaLegible(c.depositoRecibidoEl)}` : ""}`
            : "Sin depósito"}
        </Dato>
        {c.tieneComponenteVariable && (
          <Dato etiqueta="Parte variable">{porcentaje(c.porcentajeFacturacion)} de la facturación</Dato>
        )}
      </dl>
      {lineaSigue}
    </Panel>
  );
}
