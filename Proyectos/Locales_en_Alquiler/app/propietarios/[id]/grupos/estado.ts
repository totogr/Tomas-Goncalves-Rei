import type { ErroresGrupo } from "@/lib/dominio/propietarios";

/*
  Aparte de las acciones porque un archivo "use server" solo puede exportar
  funciones async: el estado inicial es un objeto.
*/
export type EstadoGrupo = { errores: ErroresGrupo };

export const ESTADO_GRUPO_INICIAL: EstadoGrupo = { errores: {} };
