import { indiceDelAjuste } from "@/lib/dominio/actualizacion";
import type { Alerta, DeudaPendiente } from "@/lib/dominio/alertas";
import type { Contrato, Fecha, Local, Locatario } from "@/lib/dominio/tipos";
import {
  CLAVE_MENSAJE,
  mensajeAumento,
  mensajeDeuda,
  mensajeVencimiento,
  type Mensaje,
} from "@/lib/mensajes";

/** Lo que necesita `MandarMensaje` para un aviso, salvo el ultimo envio. */
export type Envio = { clave: string; mensaje: Mensaje; telefono: string; email: string };

/*
  El mensaje de cada aviso que se le puede mandar al inquilino: deuda, ajuste
  (si ya se sabe el monto) y vencimiento. La clave del mapa es la del aviso.
  El de deuda lleva todo lo vencido del inquilino, no solo esa liquidacion:
  se le manda un solo recordatorio.
*/
export function enviosDeAvisos(e: {
  alertas: Alerta[];
  contratos: Contrato[];
  locatarios: Locatario[];
  locales: Local[];
  deudas: (DeudaPendiente & { contratoId: string })[];
  hoy: Fecha;
  firma: string;
}): Map<string, Envio> {
  const hoy = e.hoy.slice(0, 10);
  const contratoPorId = new Map(e.contratos.map((c) => [c.id, c]));
  const locatarioPorId = new Map(e.locatarios.map((t) => [t.id, t]));
  const codigoDe = new Map(e.locales.map((l) => [l.id, l.codigo]));
  const inquilinoDe = (contratoId: string) => {
    const c = contratoPorId.get(contratoId);
    return c ? (locatarioPorId.get(c.locatarioId) ?? null) : null;
  };
  const envio = (t: Locatario, clave: string, mensaje: Mensaje): Envio => ({
    clave,
    mensaje,
    telefono: t.telefono,
    email: t.email,
  });

  const envios = new Map<string, Envio>();
  for (const a of e.alertas) {
    if (a.tipo === "deuda") {
      const deuda = e.deudas.find((d) => d.liquidacionId === a.liquidacionId);
      const t = deuda ? inquilinoDe(deuda.contratoId) : null;
      if (!t) continue;
      const suyos = new Set(e.contratos.filter((c) => c.locatarioId === t.id).map((c) => c.id));
      const vencidas = e.deudas
        .filter((d) => suyos.has(d.contratoId) && d.saldo > 0 && d.fechaVencimiento.slice(0, 10) < hoy)
        .map((d) => ({
          periodo: d.periodo,
          codigoLocal: codigoDe.get(d.localId) ?? "?",
          fechaVencimiento: d.fechaVencimiento.slice(0, 10),
          saldo: d.saldo,
        }));
      envios.set(
        a.clave,
        envio(t, CLAVE_MENSAJE.deuda(t.id), mensajeDeuda({ inquilino: t.razonSocial, deudas: vencidas, firma: e.firma })),
      );
    } else if (a.tipo === "ajuste") {
      if (a.falta || a.alquilerActual === null || a.alquilerNuevo === null) continue;
      const c = contratoPorId.get(a.contratoId);
      const t = c ? inquilinoDe(c.id) : null;
      if (!c || !t) continue;
      envios.set(
        a.clave,
        envio(
          t,
          CLAVE_MENSAJE.aumento(c.id, a.periodo),
          mensajeAumento({
            inquilino: t.razonSocial,
            codigoLocal: a.codigoLocal,
            periodo: a.periodo,
            alquilerActual: a.alquilerActual,
            alquilerNuevo: a.alquilerNuevo,
            indice: indiceDelAjuste(c, a.periodo),
            firma: e.firma,
          }),
        ),
      );
    } else if (a.tipo === "vence") {
      const t = inquilinoDe(a.contratoId);
      if (!t) continue;
      envios.set(
        a.clave,
        envio(
          t,
          CLAVE_MENSAJE.vencimiento(a.contratoId, a.fechaFin),
          mensajeVencimiento({ inquilino: t.razonSocial, codigoLocal: a.codigoLocal, fechaFin: a.fechaFin, firma: e.firma }),
        ),
      );
    }
  }
  return envios;
}
