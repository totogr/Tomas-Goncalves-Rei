/*
  Montos de dinero como se escriben en Argentina: punto de miles y coma
  decimal. El campo muestra "500.000" mientras se escribe "500000", y al
  servidor le manda el numero limpio ("500000"), que es lo que ya leen las
  acciones. Los puntos que se tipean se ignoran: los pone el campo.
*/

export type MontoEscrito = { mostrado: string; valor: string };

const MAX_DECIMALES = 2;

function agruparMiles(enteros: string): string {
  return enteros.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatearMonto(escrito: string): MontoEscrito {
  const limpio = escrito.replace(/[^\d,]/g, "");
  const coma = limpio.indexOf(",");
  const enterosCrudos = coma < 0 ? limpio : limpio.slice(0, coma);
  const decimales =
    coma < 0 ? null : limpio.slice(coma + 1).replace(/,/g, "").slice(0, MAX_DECIMALES);
  // Sin ceros de mas adelante: "007" es 7, pero "0" queda.
  const enteros = enterosCrudos.replace(/^0+(?=\d)/, "");

  if (enteros === "" && decimales === null) return { mostrado: "", valor: "" };

  const parteEntera = enteros === "" ? "0" : enteros;
  return {
    mostrado: agruparMiles(parteEntera) + (decimales === null ? "" : `,${decimales}`),
    valor: parteEntera + (decimales ? `.${decimales}` : ""),
  };
}

/** El valor limpio ("250000.5") como se muestra ("250.000,5"). */
export function mostrarMonto(valor: string): string {
  return formatearMonto(valor.replace(".", ",")).mostrado;
}

/** Digitos y coma: lo que no cambia al formatear. */
export function significativos(texto: string): number {
  return (texto.match(/[\d,]/g) ?? []).length;
}

/**
 * Donde dejar el cursor despues de formatear: despues de la misma cantidad de
 * digitos (y coma) que tenia a su izquierda antes de formatear.
 */
export function posicionDelCursor(mostrado: string, significativosAntes: number): number {
  if (significativosAntes <= 0) return 0;
  let contados = 0;
  for (let i = 0; i < mostrado.length; i++) {
    if (/[\d,]/.test(mostrado[i])) contados++;
    if (contados === significativosAntes) return i + 1;
  }
  return mostrado.length;
}
