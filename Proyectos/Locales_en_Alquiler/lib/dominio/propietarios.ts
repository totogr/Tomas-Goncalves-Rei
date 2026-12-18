/*
  Reglas para dar de alta propietarios, propiedades y grupos de gastos.

  Mismo patron que `contratoNuevo.ts`: funciones puras que devuelven los errores
  por campo, para mostrarlos al lado de cada uno. La base no controla que una
  propiedad este en un grupo de su mismo propietario: lo controla esto.
*/

import type { CriterioProrrateoGastos, Local, TipoPropiedad } from "./tipos";

export const NOMBRE_TIPO: Record<TipoPropiedad, string> = {
  local: "Local",
  depto: "Depto",
  casa: "Casa",
  ph: "PH",
};

export const NOMBRE_CRITERIO: Record<CriterioProrrateoGastos, string> = {
  coeficiente: "Por coeficiente",
  partes_iguales: "En partes iguales",
  superficie: "Por metros cuadrados",
};

/** Sin `in`: "toString" in {} da true y dejaria pasar cualquier cosa. */
function esClave(objeto: object, clave: string): boolean {
  return Object.keys(objeto).includes(clave);
}

export type BorradorPropietario = {
  nombre: string;
  cuit: string;
  email: string;
  telefono: string;
  /** Fraccion: 0.05 = 5%. */
  comisionPorcentaje: number;
};

export type ErroresPropietario = Partial<Record<keyof BorradorPropietario, string>>;

/** null si la comision es valida. Es una fraccion: 0.05 = 5%. */
export function errorDeComision(comision: number): string | null {
  if (!Number.isFinite(comision)) return "Poné la comisión, en porcentaje.";
  if (comision < 0 || comision > 1) return "La comisión va entre 0% y 100%.";
  return null;
}

export function validarPropietario(borrador: BorradorPropietario): ErroresPropietario {
  const errores: ErroresPropietario = {};
  if (!borrador.nombre.trim()) errores.nombre = "Poné el nombre del propietario.";
  const comision = errorDeComision(borrador.comisionPorcentaje);
  if (comision) errores.comisionPorcentaje = comision;
  return errores;
}

export type BorradorPropiedad = {
  codigo: string;
  tipo: string;
  direccion: string;
  /** Rubro o uso: "Panadería", "2 ambientes". */
  descripcion: string;
  superficieM2: number;
};

export type ErroresPropiedad = Partial<Record<keyof BorradorPropiedad, string>>;

export function validarPropiedad(
  borrador: BorradorPropiedad,
  codigosExistentes: string[],
): ErroresPropiedad {
  const errores: ErroresPropiedad = {};
  const codigo = borrador.codigo.trim();

  if (!codigo) {
    errores.codigo = "Poné un código para reconocerla, por ejemplo D-05.";
  } else if (codigosExistentes.some((c) => c.toLowerCase() === codigo.toLowerCase())) {
    errores.codigo = `Ya hay una propiedad con el código ${codigo}.`;
  }

  if (!esClave(NOMBRE_TIPO, borrador.tipo)) {
    errores.tipo = "Elegí si es local, depto, casa o PH.";
  }

  if (!Number.isFinite(borrador.superficieM2) || borrador.superficieM2 < 0) {
    errores.superficieM2 = "La superficie va en m², 0 o más.";
  }

  return errores;
}

export type BorradorGrupo = {
  /** null si es un grupo nuevo. */
  id: string | null;
  propietarioId: string;
  nombre: string;
  criterio: string;
  propiedades: {
    localId: string;
    /** Fraccion. Solo cuenta con el criterio "coeficiente". */
    coeficiente: number;
  }[];
};

export type ErroresGrupo = Partial<Record<"nombre" | "criterio" | "propiedades", string>>;

/** Redondear coeficientes a mano deja migajas: 33,33 + 33,33 + 33,34. */
const TOLERANCIA = 0.0001;

export function validarGrupo(borrador: BorradorGrupo, locales: Local[]): ErroresGrupo {
  const errores: ErroresGrupo = {};

  if (!borrador.nombre.trim()) {
    errores.nombre = "Poné un nombre, por ejemplo el del edificio.";
  }
  if (!esClave(NOMBRE_CRITERIO, borrador.criterio)) {
    errores.criterio = "Elegí cómo se reparten los gastos.";
  }
  if (borrador.propiedades.length === 0) {
    errores.propiedades = "Elegí al menos una propiedad.";
    return errores;
  }

  const porId = new Map(locales.map((l) => [l.id, l]));
  for (const elegida of borrador.propiedades) {
    const local = porId.get(elegida.localId);
    if (!local || local.propietarioId !== borrador.propietarioId) {
      errores.propiedades = "Solo se pueden agrupar propiedades del mismo propietario.";
      return errores;
    }
    if (local.grupoId && local.grupoId !== borrador.id) {
      errores.propiedades = `${local.codigo} ya está en otro grupo.`;
      return errores;
    }
  }

  if (borrador.criterio === "coeficiente") {
    const fueraDeRango = borrador.propiedades.some(
      (p) => !Number.isFinite(p.coeficiente) || p.coeficiente < 0 || p.coeficiente > 1,
    );
    if (fueraDeRango) {
      errores.propiedades = "Cada coeficiente va entre 0% y 100%.";
      return errores;
    }
    const suma = borrador.propiedades.reduce((s, p) => s + p.coeficiente, 0);
    if (Math.abs(suma - 1) > TOLERANCIA) {
      errores.propiedades = `Los coeficientes tienen que sumar 100%: hoy suman ${(suma * 100).toFixed(2)}%.`;
    }
  }

  return errores;
}
