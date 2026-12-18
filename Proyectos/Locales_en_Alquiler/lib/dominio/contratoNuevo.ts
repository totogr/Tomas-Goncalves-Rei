/*
  Validacion de un contrato cargado a mano desde el formulario.

  Vive en el dominio y no en la pantalla porque son reglas del negocio, no del
  navegador: un local no puede estar alquilado dos veces a la vez, un aumento
  del 1500% es un error de tipeo, un contrato no puede terminar antes de
  empezar. La pantalla las muestra, pero no las decide.

  Es una funcion pura: recibe lo que se cargo y los contratos que ya tiene ese
  local, y devuelve un diccionario campo -> mensaje. Vacio = se puede guardar.
*/

import type { Fecha, TipoActualizacion, TipoMora } from "./tipos";

/** Lo que sale del formulario, ya convertido a numeros. */
export type BorradorContrato = {
  localId: string;
  /** A que se dedica el local. Reemplaza al "Disponible" que traia vacante. */
  rubro: string;
  /** Vacio si se esta cargando un locatario nuevo. */
  locatarioId: string;
  razonSocial: string;
  cuit: string;
  email: string;
  telefono: string;
  fechaInicio: Fecha;
  fechaFin: Fecha;
  alquilerBase: number;
  actualizacionPeriodicidadMeses: number;
  /** Fraccion, no porcentaje: 0.15 = 15%. */
  actualizacionPorcentaje: number;
  actualizacionMesAncla: number;
  tieneComponenteVariable: boolean;
  /** Fraccion, no porcentaje: 0.05 = 5%. */
  porcentajeFacturacion: number;
  diaVencimiento: number;
  actualizacionTipo: TipoActualizacion;
  moraTipo: TipoMora;
  /** Fraccion: 0.05 = 5% mensual, 0.005 = 0,5% diario. 0 sin mora. */
  moraTasa: number;
  /** Deposito en garantia, en pesos. 0 o ausente = sin deposito. */
  depositoMonto?: number;
  depositoRecibidoEl?: Fecha | null;
};

export type ErroresContrato = Partial<Record<keyof BorradorContrato, string>>;

/** Solo las fechas: es lo unico que hace falta para detectar el solapamiento. */
export type Vigencia = { fechaInicio: Fecha; fechaFin: Fecha };

/*
  Un aumento no puede superar el 500%. No es una regla del negocio sino una
  red contra el error mas probable del formulario: escribir 15 donde va 0,15.
*/
const AUMENTO_MAXIMO = 5;

const TIPOS_ACTUALIZACION: TipoActualizacion[] = ["fijo", "ipc", "icl"];
const TIPOS_MORA: TipoMora[] = ["ninguna", "mensual", "diaria"];

/* Topes de la mora: igual que AUMENTO_MAXIMO, redes contra el error de tipeo. */
const MORA_MENSUAL_MAXIMA = 0.2;
const MORA_DIARIA_MAXIMA = 0.02;

/** Dos vigencias se pisan si cada una arranca antes de que termine la otra. */
export function seSuperponen(a: Vigencia, b: Vigencia): boolean {
  return a.fechaInicio <= b.fechaFin && b.fechaInicio <= a.fechaFin;
}

function soloDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

export function validarContrato(
  borrador: BorradorContrato,
  vigenciasDelLocal: Vigencia[],
): ErroresContrato {
  const errores: ErroresContrato = {};

  if (!borrador.localId) {
    errores.localId = "Elegí qué propiedad se alquila.";
  }

  if (!borrador.rubro.trim()) {
    errores.rubro = "Poné el rubro o uso de la propiedad: hasta ahora figura como disponible.";
  }

  // El locatario es uno existente o uno nuevo; si es nuevo, hace falta el nombre.
  if (!borrador.locatarioId) {
    Object.assign(
      errores,
      validarInquilino(
        borrador,
        "Poné la razón social del inquilino, o elegí uno de los que ya están cargados.",
      ),
    );
  }

  return { ...errores, ...validarCondiciones(borrador, vigenciasDelLocal) };
}

/**
 * Lo mismo, para corregir un contrato que ya existe. La propiedad no se cambia
 * (cambiarla es otro contrato), y los datos del inquilino se editan siempre.
 * `vigenciasDeLosOtros` no incluye al contrato que se edita: no se pisa consigo mismo.
 */
export function validarEdicion(
  borrador: BorradorContrato,
  vigenciasDeLosOtros: Vigencia[],
): ErroresContrato {
  // Al editar no hay lista de inquilinos: no se sugiere elegir otro.
  return {
    ...validarInquilino(borrador, "Poné la razón social del inquilino."),
    ...validarCondiciones(borrador, vigenciasDeLosOtros),
  };
}

function validarInquilino(borrador: BorradorContrato, faltaNombre: string): ErroresContrato {
  const errores: ErroresContrato = {};
  if (!borrador.razonSocial.trim()) {
    errores.razonSocial = faltaNombre;
  }
  if (borrador.cuit.trim() && soloDigitos(borrador.cuit).length !== 11) {
    errores.cuit = "El CUIT tiene 11 dígitos. Se pueden poner con o sin guiones.";
  }
  if (borrador.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(borrador.email)) {
    errores.email = "Ese email no parece válido.";
  }
  return errores;
}

/** Plazo, alquiler, actualizacion, variable, mora y solapamiento. */
function validarCondiciones(
  borrador: BorradorContrato,
  vigencias: Vigencia[],
): ErroresContrato {
  const errores: ErroresContrato = {};

  if (!borrador.fechaInicio) {
    errores.fechaInicio = "Poné desde cuándo rige el contrato.";
  }
  if (!borrador.fechaFin) {
    errores.fechaFin = "Poné hasta cuándo rige el contrato.";
  } else if (borrador.fechaInicio && borrador.fechaFin <= borrador.fechaInicio) {
    errores.fechaFin = "El contrato tiene que terminar después de empezar.";
  }

  if (!(borrador.alquilerBase > 0)) {
    errores.alquilerBase = "El alquiler tiene que ser mayor a cero.";
  }

  if (!Number.isInteger(borrador.diaVencimiento) ||
      borrador.diaVencimiento < 1 ||
      borrador.diaVencimiento > 31) {
    errores.diaVencimiento = "Tiene que ser un día del mes, del 1 al 31.";
  }

  if (!TIPOS_ACTUALIZACION.includes(borrador.actualizacionTipo)) {
    errores.actualizacionTipo = "Elegí cómo se actualiza el alquiler.";
  }

  if (!Number.isInteger(borrador.actualizacionPeriodicidadMeses) ||
      borrador.actualizacionPeriodicidadMeses < 0) {
    errores.actualizacionPeriodicidadMeses =
      "Poné cada cuántos meses se actualiza, o 0 si el alquiler es fijo.";
  } else if (borrador.actualizacionPeriodicidadMeses > 0) {
    // Con un indice el aumento sale del indice: solo el % fijo pide porcentaje.
    if (borrador.actualizacionTipo === "fijo") {
      if (!(borrador.actualizacionPorcentaje > 0)) {
        errores.actualizacionPorcentaje =
          "Si el contrato se actualiza, el aumento tiene que ser mayor a cero.";
      } else if (borrador.actualizacionPorcentaje > AUMENTO_MAXIMO) {
        errores.actualizacionPorcentaje =
          "Ese aumento supera el 500%. Revisá que no sobre un cero.";
      }
    }
    if (!Number.isInteger(borrador.actualizacionMesAncla) ||
        borrador.actualizacionMesAncla < 1 ||
        borrador.actualizacionMesAncla > 12) {
      errores.actualizacionMesAncla = "Tiene que ser un mes del año.";
    }
  }

  if (borrador.tieneComponenteVariable) {
    if (!(borrador.porcentajeFacturacion > 0)) {
      errores.porcentajeFacturacion =
        "Si el contrato tiene componente variable, poné qué porcentaje de la facturación se cobra.";
    } else if (borrador.porcentajeFacturacion > 1) {
      errores.porcentajeFacturacion = "No puede ser más del 100% de la facturación.";
    }
  }

  if (!TIPOS_MORA.includes(borrador.moraTipo)) {
    errores.moraTipo = "Elegí cómo se cobra la mora.";
  } else if (
    borrador.moraTipo === "mensual" &&
    !(borrador.moraTasa > 0 && borrador.moraTasa <= MORA_MENSUAL_MAXIMA)
  ) {
    errores.moraTasa = "La mora mensual tiene que ser mayor a 0 y no más del 20%.";
  } else if (
    borrador.moraTipo === "diaria" &&
    !(borrador.moraTasa > 0 && borrador.moraTasa <= MORA_DIARIA_MAXIMA)
  ) {
    errores.moraTasa =
      "El punitorio diario tiene que ser mayor a 0 y no más del 2%. Revisá que no sobre un cero.";
  }

  // El solapamiento se marca en la fecha de inicio, que es la que hay que correr.
  if (borrador.fechaInicio && borrador.fechaFin && !errores.fechaFin) {
    const pisa = vigencias.some((v) => seSuperponen(borrador, v));
    if (pisa) {
      errores.fechaInicio =
        "La propiedad ya tiene un contrato en esas fechas. No se puede alquilar dos veces el mismo período.";
    }
  }

  if (borrador.depositoMonto !== undefined && !(borrador.depositoMonto >= 0)) {
    errores.depositoMonto = "El depósito no puede ser negativo.";
  }

  return errores;
}
