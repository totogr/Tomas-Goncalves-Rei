import type { BorradorContrato } from "@/lib/dominio/contratoNuevo";
import type { TipoMora } from "@/lib/dominio/tipos";

/*
  Lo que muestra el formulario del contrato, como se tipea: textos, y los
  porcentajes como los dice la gente ("15", no 0.15). Vive fuera del
  componente de cliente para que las paginas (de servidor) puedan armarlo.
*/

export type ModoFormulario =
  | { tipo: "alta" }
  | { tipo: "renovar" }
  | { tipo: "editar"; contratoId: string; fechasBloqueadas: boolean };

/** "ninguna" es "no se actualiza": en el borrador es periodicidad 0. */
export type ComoSeActualiza = "ninguna" | "fijo" | "ipc" | "icl";

export type ValoresContrato = {
  localId: string;
  rubro: string;
  locatarioId: string;
  razonSocial: string;
  cuit: string;
  email: string;
  telefono: string;
  fechaInicio: string;
  fechaFin: string;
  alquilerBase: string;
  actualizacion: ComoSeActualiza;
  periodicidad: string;
  porcentaje: string;
  mesAncla: string;
  variable: boolean;
  pctFacturacion: string;
  diaVencimiento: string;
  moraTipo: TipoMora;
  moraTasa: string;
  depositoMonto: string;
  depositoRecibidoEl: string;
};

/** La tasa que se propone al elegir cada tipo de mora. */
export const TASA_SUGERIDA: Record<TipoMora, string> = {
  ninguna: "",
  mensual: "5",
  diaria: "0.5",
};

export function valoresDeAlta(fechaInicio: string): ValoresContrato {
  return {
    localId: "",
    rubro: "",
    locatarioId: "",
    razonSocial: "",
    cuit: "",
    email: "",
    telefono: "",
    fechaInicio,
    fechaFin: "",
    alquilerBase: "",
    actualizacion: "fijo",
    periodicidad: "6",
    porcentaje: "",
    // Sin otro pacto, ajusta contando desde el mes en que empieza.
    mesAncla: String(Number(fechaInicio.slice(5, 7))),
    variable: false,
    pctFacturacion: "",
    diaVencimiento: "10",
    moraTipo: "mensual",
    moraTasa: TASA_SUGERIDA.mensual,
    depositoMonto: "",
    depositoRecibidoEl: fechaInicio,
  };
}

/** 0.15 -> "15". Redondeado a centesimos de punto para no mostrar 14.999999. */
function comoPorcentaje(fraccion: number): string {
  return String(Math.round(fraccion * 10000) / 100);
}

export function valoresDeBorrador(b: BorradorContrato): ValoresContrato {
  const seActualiza = b.actualizacionPeriodicidadMeses > 0;
  return {
    localId: b.localId,
    rubro: b.rubro,
    locatarioId: b.locatarioId,
    razonSocial: b.razonSocial,
    cuit: b.cuit,
    email: b.email,
    telefono: b.telefono,
    fechaInicio: b.fechaInicio,
    fechaFin: b.fechaFin,
    alquilerBase: String(b.alquilerBase),
    actualizacion: seActualiza ? b.actualizacionTipo : "ninguna",
    periodicidad: seActualiza ? String(b.actualizacionPeriodicidadMeses) : "6",
    porcentaje:
      seActualiza && b.actualizacionTipo === "fijo" ? comoPorcentaje(b.actualizacionPorcentaje) : "",
    mesAncla: String(b.actualizacionMesAncla),
    variable: b.tieneComponenteVariable,
    pctFacturacion: b.tieneComponenteVariable ? comoPorcentaje(b.porcentajeFacturacion) : "",
    diaVencimiento: String(b.diaVencimiento),
    moraTipo: b.moraTipo,
    moraTasa: b.moraTipo === "ninguna" ? "" : comoPorcentaje(b.moraTasa),
    depositoMonto: b.depositoMonto ? String(b.depositoMonto) : "",
    depositoRecibidoEl: b.depositoRecibidoEl ?? b.fechaInicio,
  };
}
