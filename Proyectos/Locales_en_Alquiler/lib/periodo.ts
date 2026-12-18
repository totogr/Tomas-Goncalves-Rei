import "server-only";
import { cookies } from "next/headers";
import { periodoAMostrar } from "@/lib/dominio/periodos";
import type { Periodo } from "@/lib/dominio/tipos";
import { mesActual } from "@/lib/reloj";

/*
  El ultimo mes elegido en un selector de mes (lo guarda SelectorPeriodo). Es
  una cookie de sesion: al cerrar el navegador, o al salir, se vuelve al mes
  actual.
*/
export const COOKIE_PERIODO = "periodo";

/** El mes de la pantalla: el de la URL, el ultimo elegido o el actual. */
export async function periodoDeLaPantalla(deLaUrl: string | undefined): Promise<Periodo> {
  const guardado = (await cookies()).get(COOKIE_PERIODO)?.value;
  return periodoAMostrar(deLaUrl, guardado, mesActual());
}
