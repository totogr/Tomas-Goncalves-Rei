/*
  Los inquilinos, como los busca el que cobra: "el 98% vienen a pagar a la
  oficina" [E2]. No se dan de baja: el que no tiene un contrato vigente ni uno
  que empiece despues pasa solo a "anteriores", con su deuda si quedo debiendo.
*/

import type { Contrato, Fecha, Local, Locatario } from "./tipos";

export type FilaInquilino = {
  locatario: Locatario;
  /** Codigos de las propiedades que alquila hoy o va a alquilar. */
  propiedades: string[];
  /** Lo que debe, de cualquier mes y cualquier contrato. */
  deuda: number;
  /** Su ultimo contrato: para los anteriores, donde estuvo y hasta cuando. */
  ultimo: { codigoLocal: string; fechaFin: Fecha } | null;
};

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

function sinTildes(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function listarInquilinos(entrada: {
  locatarios: Locatario[];
  contratos: Contrato[];
  locales: Local[];
  deudas: { contratoId: string; saldo: number }[];
  hoy: Fecha;
}): { activos: FilaInquilino[]; anteriores: FilaInquilino[] } {
  const dia = entrada.hoy.slice(0, 10);
  const codigoDe = new Map(entrada.locales.map((l) => [l.id, l.codigo]));
  const deudaDe = new Map<string, number>();
  for (const d of entrada.deudas) deudaDe.set(d.contratoId, (deudaDe.get(d.contratoId) ?? 0) + d.saldo);

  const activos: FilaInquilino[] = [];
  const anteriores: FilaInquilino[] = [];

  for (const locatario of entrada.locatarios) {
    const suyos = entrada.contratos.filter((c) => c.locatarioId === locatario.id);
    const siguen = suyos.filter((c) => c.fechaFin >= dia);
    const ultimo = [...suyos].sort((a, b) => b.fechaFin.localeCompare(a.fechaFin))[0];
    const fila: FilaInquilino = {
      locatario,
      propiedades: [...new Set(siguen.map((c) => codigoDe.get(c.localId) ?? "?"))].sort(),
      deuda: redondear(suyos.reduce((s, c) => s + (deudaDe.get(c.id) ?? 0), 0)),
      ultimo: ultimo
        ? { codigoLocal: codigoDe.get(ultimo.localId) ?? "?", fechaFin: ultimo.fechaFin }
        : null,
    };
    (siguen.length > 0 ? activos : anteriores).push(fila);
  }

  activos.sort((a, b) => a.locatario.razonSocial.localeCompare(b.locatario.razonSocial));
  anteriores.sort((a, b) => {
    if (!a.ultimo) return b.ultimo ? 1 : 0;
    if (!b.ultimo) return -1;
    return b.ultimo.fechaFin.localeCompare(a.ultimo.fechaFin);
  });
  return { activos, anteriores };
}

/** Por nombre, CUIT o codigo de propiedad, sin mayusculas ni tildes. Vacio: todos. */
export function buscarInquilinos(filas: FilaInquilino[], texto: string): FilaInquilino[] {
  const buscado = sinTildes(texto.trim());
  if (!buscado) return filas;
  return filas.filter((f) =>
    [f.locatario.razonSocial, f.locatario.cuit, ...f.propiedades, f.ultimo?.codigoLocal ?? ""].some(
      (campo) => sinTildes(campo).includes(buscado),
    ),
  );
}
