import { describe, it, expect } from "vitest";
import type { Contrato, Parametros } from "./tipos";

describe("tipos del dominio", () => {
  it("un contrato se puede construir con todos sus campos", () => {
    const contrato: Contrato = {
      id: "c1",
      localId: "l1",
      locatarioId: "t1",
      fechaInicio: "2026-01-01",
      fechaFin: "2027-12-31",
      alquilerBase: 300000,
      actualizacionPeriodicidadMeses: 6,
      actualizacionPorcentaje: 0.15,
      actualizacionMesAncla: 1,
      tieneComponenteVariable: false,
      porcentajeFacturacion: 0,
      diaVencimiento: 10,
      fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
    };
    expect(contrato.alquilerBase).toBe(300000);
  });

  it("los parametros globales son la base de la comision y desde cuando comisiona solo el alquiler", () => {
    const parametros: Parametros = { baseComision: "cobrado", comisionSoloAlquilerDesde: null };
    expect(Object.keys(parametros)).toHaveLength(2);
  });
});
