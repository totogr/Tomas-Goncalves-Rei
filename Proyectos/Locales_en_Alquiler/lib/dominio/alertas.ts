import type {
  Contrato,
  Fecha,
  IndiceFaltante,
  Indices,
  Local,
  Periodo,
  TipoIndice,
} from "./tipos";
import {
  diasEntre,
  periodoAnterior,
  periodoDeFecha,
  sumarDias,
  sumarMeses,
} from "./periodos";
import { proximaActualizacion } from "./actualizacion";
import { diasVigentesEnPeriodo } from "./prorrateo";
import type { ServicioAdeudado } from "./servicios";
import { yaTermino } from "./estadoContrato";
import { fueRenovado } from "./salida";

/*
  Los avisos del Inicio. No se guardan: se deducen de los datos cada vez, asi
  cuando el problema se resuelve solo (el locatario pago) el aviso desaparece
  sin que nadie lo marque. Lo unico que se guarda es la clave de los que el
  usuario marco como resueltos, y por eso la clave tiene que ser estable y
  cambiar cuando el problema es otro.
*/

export const DIAS_AVISO_VENCIMIENTO = 60;

export type DeudaPendiente = {
  liquidacionId: string;
  localId: string;
  periodo: Periodo;
  fechaVencimiento: Fecha;
  saldo: number;
};

export type Alerta =
  | {
      tipo: "deuda";
      clave: string;
      liquidacionId: string;
      codigoLocal: string;
      periodo: Periodo;
      fechaVencimiento: Fecha;
      saldo: number;
      diasDeAtraso: number;
    }
  | {
      tipo: "vence";
      clave: string;
      contratoId: string;
      codigoLocal: string;
      fechaFin: Fecha;
      diasRestantes: number;
    }
  | {
      tipo: "ajuste";
      clave: string;
      contratoId: string;
      codigoLocal: string;
      periodo: Periodo;
      /** null si falta un indice para calcularlo. */
      alquilerActual: number | null;
      alquilerNuevo: number | null;
      /** Por que indice ajusta. null si es un % fijo. */
      indice: TipoIndice | null;
      falta: IndiceFaltante | null;
    }
  | { tipo: "servicio"; clave: string; codigoLocal: string; nombre: string; periodo: Periodo }
  | { tipo: "facturacion"; clave: string; codigoLocal: string; periodo: Periodo }
  | { tipo: "salida"; clave: string; contratoId: string; codigoLocal: string; fechaFin: Fecha };

export type EntradaAlertas = {
  hoy: Fecha;
  locales: Local[];
  contratos: Contrato[];
  deudas: DeudaPendiente[];
  /** Ids de contratos que ya declararon la facturacion del mes anterior a hoy. */
  facturacionDeclarada: Set<string>;
  indices: Indices;
  /** Servicios sin comprobante pasado el vencimiento (ver `serviciosAdeudados`). */
  serviciosAdeudados: ServicioAdeudado[];
  /** Contratos con la salida del deposito ya liquidada. */
  contratosConSalida?: Set<string>;
};

/** El mes que se esta por cerrar: del que se pide la facturacion. */
export function mesAnterior(hoy: Fecha): Periodo {
  return periodoAnterior(periodoDeFecha(hoy));
}

export function detectarAlertas(entrada: EntradaAlertas): Alerta[] {
  const hoy = entrada.hoy.slice(0, 10);
  const mesActual = periodoDeFecha(hoy);
  const codigo = new Map(entrada.locales.map((l) => [l.id, l.codigo]));
  const codigoDe = (localId: string) => codigo.get(localId) ?? "?";
  const porCodigo = (a: { codigoLocal: string }, b: { codigoLocal: string }) =>
    a.codigoLocal.localeCompare(b.codigoLocal);

  const deudas: Alerta[] = entrada.deudas
    .filter((d) => d.saldo > 0 && d.fechaVencimiento.slice(0, 10) < hoy)
    .map((d) => ({
      tipo: "deuda" as const,
      clave: `deuda:${d.liquidacionId}`,
      liquidacionId: d.liquidacionId,
      codigoLocal: codigoDe(d.localId),
      periodo: d.periodo,
      fechaVencimiento: d.fechaVencimiento.slice(0, 10),
      saldo: d.saldo,
      diasDeAtraso: diasEntre(d.fechaVencimiento, hoy),
    }))
    .sort((a, b) => b.diasDeAtraso - a.diasDeAtraso);

  const servicios: Alerta[] = entrada.serviciosAdeudados
    .map((s) => ({
      tipo: "servicio" as const,
      clave: `servicio:${s.servicioId}:${s.periodo}`,
      codigoLocal: codigoDe(s.localId),
      nombre: s.nombre,
      periodo: s.periodo,
    }))
    .sort(
      (a, b) =>
        a.codigoLocal.localeCompare(b.codigoLocal) || a.periodo.localeCompare(b.periodo),
    );

  const limite = sumarDias(hoy, DIAS_AVISO_VENCIMIENTO);
  const vencen: Alerta[] = entrada.contratos
    .filter((c) => c.fechaFin >= hoy && c.fechaFin <= limite)
    // Si ya se cargo el contrato que sigue, no hay nada que avisar.
    .filter(
      (c) =>
        !entrada.contratos.some(
          (o) => o.localId === c.localId && o.fechaInicio > c.fechaFin,
        ),
    )
    .sort((a, b) => a.fechaFin.localeCompare(b.fechaFin))
    .map((c) => ({
      tipo: "vence" as const,
      clave: `vence:${c.id}:${c.fechaFin}`,
      contratoId: c.id,
      codigoLocal: codigoDe(c.localId),
      fechaFin: c.fechaFin,
      diasRestantes: diasEntre(hoy, c.fechaFin),
    }));

  // Contratos terminados con deposito sin liquidar (si se renovo, el deposito paso al nuevo).
  const salidas: Alerta[] = entrada.contratos
    .filter(
      (c) =>
        (c.depositoMonto ?? 0) > 0 &&
        yaTermino(c, hoy) &&
        !entrada.contratosConSalida?.has(c.id) &&
        !fueRenovado(c, entrada.contratos),
    )
    .sort((a, b) => a.fechaFin.localeCompare(b.fechaFin))
    .map((c) => ({
      tipo: "salida" as const,
      clave: `salida:${c.id}`,
      contratoId: c.id,
      codigoLocal: codigoDe(c.localId),
      fechaFin: c.fechaFin,
    }));

  const mesQueViene = sumarMeses(mesActual, 1);
  const ajustes: Alerta[] = [];
  for (const c of entrada.contratos) {
    if (c.fechaInicio > hoy || c.fechaFin < hoy) continue;
    // Desde el mes anterior, para que un ajuste de este mismo mes tambien cuente.
    const proximo = proximaActualizacion(c, periodoAnterior(mesActual), entrada.indices);
    if (!proximo || proximo.periodo > mesQueViene) continue;
    ajustes.push({
      tipo: "ajuste",
      clave: `ajuste:${c.id}:${proximo.periodo}`,
      contratoId: c.id,
      codigoLocal: codigoDe(c.localId),
      periodo: proximo.periodo,
      alquilerActual: proximo.alquilerActual,
      alquilerNuevo: proximo.alquilerNuevo,
      indice: c.actualizacionTipo === "fijo" ? null : c.actualizacionTipo,
      falta: proximo.falta,
    });
  }
  ajustes.sort(porCodigo);

  const periodoFacturacion = mesAnterior(hoy);
  const facturacion: Alerta[] = entrada.contratos
    .filter(
      (c) =>
        c.tieneComponenteVariable &&
        diasVigentesEnPeriodo(c, periodoFacturacion) > 0 &&
        !entrada.facturacionDeclarada.has(c.id),
    )
    .map((c) => ({
      tipo: "facturacion" as const,
      clave: `facturacion:${c.id}:${periodoFacturacion}`,
      codigoLocal: codigoDe(c.localId),
      periodo: periodoFacturacion,
    }))
    .sort(porCodigo);

  return [...deudas, ...servicios, ...vencen, ...salidas, ...ajustes, ...facturacion];
}
