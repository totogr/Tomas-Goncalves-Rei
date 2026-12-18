import { describe, expect, it } from "vitest";
import {
  arreglosPorContrato,
  contratoDelMes,
  motivoParaNoDescontar,
  renglonDeArreglo,
  type Arreglo,
} from "./arreglos";
import type { Contrato } from "./tipos";

function contrato(id: string, fechaInicio: string, fechaFin: string): Contrato {
  return {
    id, localId: "l1", locatarioId: "t1", fechaInicio, fechaFin, alquilerBase: 100000,
    actualizacionPeriodicidadMeses: 0, actualizacionPorcentaje: 0, actualizacionMesAncla: 1,
    tieneComponenteVariable: false, porcentajeFacturacion: 0, diaVencimiento: 10,
    fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "ninguna", moraTasa: 0,
  };
}

function arreglo(datos: Partial<Arreglo>): Arreglo {
  return {
    id: "a1", localId: "l1", contratoId: "c1", fecha: "2026-10-05", descripcion: "Termotanque",
    monto: 50000, pagadoPor: "inquilino", periodo: "2026-10", ...datos,
  };
}

describe("renglonDeArreglo", () => {
  it("es un descuento con la descripcion", () => {
    expect(renglonDeArreglo({ descripcion: "Termotanque", monto: 50000 })).toEqual({
      tipo: "arreglo",
      descripcion: "Arreglo · Termotanque",
      monto: -50000,
    });
  });
});

describe("contratoDelMes", () => {
  it("el que rige en el mes; si hay dos, el que entro despues", () => {
    const viejo = contrato("c1", "2025-01-01", "2026-10-15");
    const nuevo = contrato("c2", "2026-10-16", "2028-10-15");
    expect(contratoDelMes("l1", [viejo, nuevo], "2026-10")?.id).toBe("c2");
    expect(contratoDelMes("l1", [viejo, nuevo], "2026-09")?.id).toBe("c1");
    expect(contratoDelMes("l1", [viejo], "2026-11")).toBeNull();
  });
});

describe("arreglosPorContrato", () => {
  it("solo los que pago el inquilino, agrupados por contrato", () => {
    const mapa = arreglosPorContrato([
      arreglo({ id: "a1" }),
      arreglo({ id: "a2", descripcion: "Canilla", monto: 3000 }),
      arreglo({ id: "a3", pagadoPor: "administracion", contratoId: null }),
    ]);
    expect([...mapa.keys()]).toEqual(["c1"]);
    expect(mapa.get("c1")).toEqual([
      { descripcion: "Termotanque", monto: 50000 },
      { descripcion: "Canilla", monto: 3000 },
    ]);
  });
});

describe("motivoParaNoDescontar", () => {
  const base = { mes: "octubre 2026", monto: 50000, hayContrato: true, liquidacion: null, rendicionPagada: false };
  it("del inquilino: necesita un contrato en el mes", () => {
    expect(motivoParaNoDescontar({ ...base, pagadoPor: "inquilino", hayContrato: false })).toBe(
      "En octubre 2026 no hay inquilino en la propiedad: lo tuvo que pagar la administración.",
    );
  });
  it("del inquilino: no se descuenta de un mes ya pagado", () => {
    expect(
      motivoParaNoDescontar({ ...base, pagadoPor: "inquilino", liquidacion: { saldo: 20000 } }),
    ).toBe("La liquidación de octubre 2026 ya está paga: elegí el mes que viene.");
    expect(motivoParaNoDescontar({ ...base, pagadoPor: "inquilino", liquidacion: { saldo: 50000 } })).toBeNull();
  });
  it("de la administracion: no con la rendicion pagada", () => {
    expect(motivoParaNoDescontar({ ...base, pagadoPor: "administracion", rendicionPagada: true })).toBe(
      "La rendición de octubre 2026 ya está pagada: cargalo en el mes que viene.",
    );
    expect(motivoParaNoDescontar({ ...base, pagadoPor: "administracion", hayContrato: false })).toBeNull();
  });
});
