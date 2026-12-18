/*
  Presentacion. Las fechas se guardan siempre en ISO ("2026-03-12") porque de
  eso dependen el orden y las comparaciones; aca se dan vuelta para mostrarlas.
*/
export { periodoLegible, fechaLegible } from "./dominio/periodos";
import { NOMBRE_INDICE } from "./dominio/indices";
import type { IndiceFaltante } from "./dominio/tipos";

const FORMATO_PESOS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
});

export function pesos(monto: number): string {
  // Sumar 0 convierte -0 en 0: un descuento de cero no se muestra "-$ 0,00".
  return FORMATO_PESOS.format(monto + 0);
}

export function porcentaje(valor: number): string {
  return `${(valor * 100).toFixed(2)}%`;
}

const NOMBRE_MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export function nombrePeriodo(periodo: string): string {
  const [anio, mes] = periodo.split("-").map(Number);
  return `${NOMBRE_MESES[mes - 1]} ${anio}`;
}

/*
  Como se muestra cada medio de pago. Se guarda la clave: cambiar el texto no
  toca los cobros ya cargados. "Depósito bancario" y no "Depósito", para que no
  se confunda con el deposito de garantia del contrato.
*/
export const MEDIOS_DE_PAGO: Record<string, string> = {
  transferencia: "Transferencia",
  efectivo: "Efectivo",
  cheque: "Cheque",
  deposito: "Depósito bancario",
};

/*
  El cobro que hace el deposito al liquidar la salida (bloque J). No esta en
  MEDIOS_DE_PAGO porque no se elige al cobrar: lo pone el sistema.
*/
export const MEDIO_DEPOSITO_GARANTIA = "deposito_garantia";
const OTROS_MEDIOS: Record<string, string> = {
  [MEDIO_DEPOSITO_GARANTIA]: "Depósito en garantía",
};

export function medioDePago(clave: string): string {
  return MEDIOS_DE_PAGO[clave] ?? OTROS_MEDIOS[clave] ?? clave;
}

/** "N° 0007": cuatro digitos como minimo, como los talonarios. */
export function numeroRecibo(numero: number): string {
  return `N° ${String(numero).padStart(4, "0")}`;
}

/** "ICL de agosto 2026". */
export function textoIndice(i: IndiceFaltante): string {
  return `${NOMBRE_INDICE[i.tipo]} de ${nombrePeriodo(i.periodo)}`;
}
