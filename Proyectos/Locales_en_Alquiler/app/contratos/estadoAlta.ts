import type { ErroresContrato } from "@/lib/dominio/contratoNuevo";

/*
  El estado del formulario de alta, compartido entre la accion del servidor y
  el componente de cliente.

  Vive en su propio archivo porque `acciones.ts` lleva "use server", y de un
  modulo asi solo se pueden exportar funciones async: una constante como
  ESTADO_INICIAL llega al cliente como undefined.
*/
export type EstadoAlta = { errores: ErroresContrato };

export const ESTADO_INICIAL: EstadoAlta = { errores: {} };
