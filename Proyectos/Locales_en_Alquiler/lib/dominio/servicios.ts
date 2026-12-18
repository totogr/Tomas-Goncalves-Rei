/*
  Servicios y expensas que el inquilino paga directo (luz, gas, ABL...). El
  administrador no los cobra ni los reparte: controla, mes a mes, que el
  inquilino haya traido el comprobante [E2, 28:56]. Lo unico que se guarda es
  ese comprobante; "pendiente" y "debe" se deducen del vencimiento del
  alquiler de ese mes.
*/

import type { Contrato, Fecha, MesesServicio, PagoServicio, Periodo, Servicio } from "./tipos";
import { partirPeriodo } from "./periodos";
import { diasVigentesEnPeriodo } from "./prorrateo";

export const MESES_SERVICIO: Record<MesesServicio, string> = {
  todos: "mensual",
  pares: "bimestral · meses pares",
  impares: "bimestral · meses impares",
};

/** Si hay que controlarlo en el periodo: esta activo y le toca por su frecuencia. */
export function leToca(s: Servicio, periodo: Periodo): boolean {
  if (periodo < s.desde) return false;
  if (s.hasta !== null && periodo >= s.hasta) return false;
  if (s.meses === "todos") return true;
  const { mes } = partirPeriodo(periodo);
  return s.meses === "pares" ? mes % 2 === 0 : mes % 2 === 1;
}

/** Si se sigue controlando en el mes: es el que no se puede repetir al agregar otro. */
export function servicioActivo(s: Servicio, mes: Periodo): boolean {
  return s.hasta === null || s.hasta > mes;
}

export type EstadoServicio =
  | { tipo: "pago"; fecha: Fecha }
  | { tipo: "pendiente" }
  | { tipo: "debe" };

/** Sin comprobante, "pendiente" hasta el vencimiento del alquiler y "debe" desde el dia siguiente. */
export function estadoServicio(
  pago: PagoServicio | undefined,
  vencimiento: Fecha,
  hoy: Fecha,
): EstadoServicio {
  if (pago) return { tipo: "pago", fecha: pago.fecha };
  return hoy.slice(0, 10) > vencimiento.slice(0, 10) ? { tipo: "debe" } : { tipo: "pendiente" };
}

export type ServicioDelMes = { servicio: Servicio; estado: EstadoServicio };

/** Los servicios de una propiedad que le tocan en el periodo, por nombre, con su estado. */
export function serviciosDelMes(
  servicios: Servicio[],
  pagos: PagoServicio[],
  localId: string,
  periodo: Periodo,
  vencimiento: Fecha,
  hoy: Fecha,
): ServicioDelMes[] {
  return servicios
    .filter((s) => s.localId === localId && leToca(s, periodo))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map((s) => ({
      servicio: s,
      estado: estadoServicio(
        pagos.find((p) => p.servicioId === s.id && p.periodo === periodo),
        vencimiento,
        hoy,
      ),
    }));
}

/**
 * De las liquidaciones de una propiedad en un periodo, la que lleva los
 * servicios: la del contrato que estuvo mas dias (a igualdad, la del que
 * empezo despues). Es el criterio de Propiedades para "el inquilino de ese mes".
 */
export function liquidacionDeServicios(
  liquidaciones: { id: string; contratoId: string }[],
  contratos: Contrato[],
  periodo: Periodo,
): string | null {
  let elegida: { id: string; dias: number; inicio: string } | null = null;
  for (const l of liquidaciones) {
    const c = contratos.find((x) => x.id === l.contratoId);
    const dias = c ? diasVigentesEnPeriodo(c, periodo) : 0;
    const inicio = c?.fechaInicio ?? "";
    if (
      !elegida ||
      dias > elegida.dias ||
      (dias === elegida.dias && inicio > elegida.inicio)
    ) {
      elegida = { id: l.id, dias, inicio };
    }
  }
  return elegida?.id ?? null;
}

export type ServicioAdeudado = {
  servicioId: string;
  localId: string;
  nombre: string;
  periodo: Periodo;
};

/**
 * Para los avisos: los servicios que le tocaban a cada propiedad en cada mes
 * liquidado y siguen sin comprobante pasado el vencimiento. Con dos
 * liquidaciones en el mes vale el vencimiento mas temprano: el aviso no se
 * demora por el contrato que entro a mitad de mes.
 */
export function serviciosAdeudados(
  servicios: Servicio[],
  pagos: PagoServicio[],
  liquidaciones: { localId: string; periodo: Periodo; fechaVencimiento: Fecha }[],
  hoy: Fecha,
): ServicioAdeudado[] {
  const vencimientos = new Map<string, { localId: string; periodo: Periodo; vence: Fecha }>();
  for (const l of liquidaciones) {
    const clave = `${l.localId}|${l.periodo}`;
    const vence = l.fechaVencimiento.slice(0, 10);
    const actual = vencimientos.get(clave);
    if (!actual || vence < actual.vence) {
      vencimientos.set(clave, { localId: l.localId, periodo: l.periodo, vence });
    }
  }

  const pagados = new Set(pagos.map((p) => `${p.servicioId}|${p.periodo}`));
  const adeudados: ServicioAdeudado[] = [];
  for (const { localId, periodo, vence } of vencimientos.values()) {
    if (hoy.slice(0, 10) <= vence) continue;
    for (const s of servicios) {
      if (s.localId !== localId || !leToca(s, periodo)) continue;
      if (pagados.has(`${s.id}|${periodo}`)) continue;
      adeudados.push({ servicioId: s.id, localId, nombre: s.nombre, periodo });
    }
  }
  return adeudados.sort(
    (a, b) => a.periodo.localeCompare(b.periodo) || a.nombre.localeCompare(b.nombre),
  );
}

const MAXIMO_NOMBRE = 40;

/** null si se puede agregar. `nombresActivos`: los que la propiedad ya controla. */
export function validarServicio(
  b: { nombre: string; meses: string },
  nombresActivos: string[],
): string | null {
  const nombre = b.nombre.trim();
  if (!nombre) return "Poné qué servicio se controla: luz, gas, ABL, expensas…";
  if (nombre.length > MAXIMO_NOMBRE) return `El nombre no puede tener más de ${MAXIMO_NOMBRE} letras.`;
  if (!Object.keys(MESES_SERVICIO).includes(b.meses)) return "Elegí cada cuánto viene.";
  if (nombresActivos.some((n) => n.trim().toLowerCase() === nombre.toLowerCase())) {
    return `Ya se controla «${nombre}» en esta propiedad.`;
  }
  return null;
}
