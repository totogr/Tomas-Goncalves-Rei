import "server-only";
import { traerDocumentos, traerLiquidacionDelPago, type DatosDocumentos } from "@/lib/db/consultas";
import { armarHoja, armarRecibo } from "@/lib/dominio/recibo";
import {
  liquidacionDeServicios,
  serviciosDelMes,
  type EstadoServicio,
  type ServicioDelMes,
} from "@/lib/dominio/servicios";
import { fechaLegible } from "@/lib/formato";
import { hoy as hoyArgentina } from "@/lib/reloj";

export function textoDelServicio(e: EstadoServicio): string {
  return e.tipo === "pago" ? `pagó el ${fechaLegible(e.fecha)}` : e.tipo;
}

/** Solo una de las liquidaciones de la propiedad en el mes lleva los servicios. */
function serviciosQueLleva(datos: DatosDocumentos): ServicioDelMes[] {
  const { liquidacion, local } = datos;
  const lleva =
    liquidacionDeServicios(datos.delMismoMes, datos.contratos, liquidacion.periodo) ===
    liquidacion.id;
  if (!lleva) return [];
  return serviciosDelMes(
    datos.servicios, datos.pagosServicios, local.id,
    liquidacion.periodo, liquidacion.fechaVencimiento, hoyArgentina(),
  );
}

/*
  Lo que muestran la hoja y el recibo, igual en la pantalla y en el PDF.
  null si no existe o es de otra cuenta (RLS no lo devuelve).
*/
export async function datosDeLaHoja(liquidacionId: string) {
  const datos = await traerDocumentos(liquidacionId);
  if (!datos) return null;
  const { liquidacion, local, locatario, propietario } = datos;
  return {
    tipo: "hoja" as const,
    liquidacionId,
    local,
    locatario,
    propietario,
    hoja: armarHoja(liquidacion, liquidacion.pagos, local.codigo, serviciosQueLleva(datos)),
  };
}

export async function datosDelRecibo(pagoId: string) {
  const liquidacionId = await traerLiquidacionDelPago(pagoId);
  if (!liquidacionId) return null;
  const datos = await traerDocumentos(liquidacionId);
  if (!datos) return null;
  const { liquidacion, local, locatario, propietario } = datos;
  const recibo = armarRecibo(
    liquidacion, liquidacion.pagos, pagoId, local.codigo, serviciosQueLleva(datos),
  );
  if (!recibo) return null;
  return { tipo: "recibo" as const, liquidacionId, local, locatario, propietario, recibo };
}

export type DatosHoja = NonNullable<Awaited<ReturnType<typeof datosDeLaHoja>>>;
export type DatosDelRecibo = NonNullable<Awaited<ReturnType<typeof datosDelRecibo>>>;
export type DatosDocumento = DatosHoja | DatosDelRecibo;
