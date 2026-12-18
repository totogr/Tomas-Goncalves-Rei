import { fechaArgentina, periodoDeFecha } from "@/lib/dominio/periodos";
import type { Fecha, Periodo } from "@/lib/dominio/tipos";

/*
  El unico lugar del sistema que lee la hora de la maquina.

  Vive fuera del dominio a proposito: el dominio recibe `hoy` como argumento y
  asi se puede testear con cualquier fecha. Las pantallas, las acciones y la
  capa de datos lo piden aca.
*/

export function hoy(): Fecha {
  return fechaArgentina(new Date());
}

export function mesActual(): Periodo {
  return periodoDeFecha(hoy());
}
