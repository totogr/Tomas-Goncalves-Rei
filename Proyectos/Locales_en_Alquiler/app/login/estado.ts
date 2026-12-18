/*
  Aparte de las acciones porque un archivo "use server" solo puede exportar
  funciones async: el estado inicial es un objeto.
*/
export type EstadoEntrada = { error: string | null };

export const ESTADO_ENTRADA_INICIAL: EstadoEntrada = { error: null };
