import { describe, it, expect } from "vitest";
import { borradorDeContrato, borradorDeRenovacion } from "./borradores";
import { sinIndices } from "./indices";
import type { Contrato, Local, Locatario } from "./tipos";

export const contrato: Contrato = {
  id: "c1", localId: "l1", locatarioId: "t1",
  fechaInicio: "2024-11-01", fechaFin: "2026-10-31",
  alquilerBase: 350000, actualizacionPeriodicidadMeses: 4,
  actualizacionPorcentaje: 0.12, actualizacionMesAncla: 11,
  tieneComponenteVariable: false, porcentajeFacturacion: 0,
  diaVencimiento: 10, fechaFinPactada: null,
  actualizacionTipo: "fijo", moraTipo: "diaria", moraTasa: 0.005,
};

export const local: Local = {
  id: "l1", codigo: "D-03", descripcion: "Monoambiente", superficieM2: 40,
  coeficienteGastos: 0, propietarioId: "p1", grupoId: null, tipo: "depto", direccion: "",
};

export const locatario: Locatario = {
  id: "t1", razonSocial: "Sofía Acosta", cuit: "27-35123456-7",
  email: "d03@inquilino-ejemplo.com", telefono: "11-5103-4455",
};

describe("borradorDeContrato", () => {
  it("copia las condiciones del contrato y los datos del inquilino", () => {
    expect(borradorDeContrato(contrato, local, locatario)).toEqual({
      localId: "l1",
      rubro: "Monoambiente",
      locatarioId: "t1",
      razonSocial: "Sofía Acosta",
      cuit: "27-35123456-7",
      email: "d03@inquilino-ejemplo.com",
      telefono: "11-5103-4455",
      fechaInicio: "2024-11-01",
      fechaFin: "2026-10-31",
      alquilerBase: 350000,
      actualizacionTipo: "fijo",
      actualizacionPeriodicidadMeses: 4,
      actualizacionPorcentaje: 0.12,
      actualizacionMesAncla: 11,
      tieneComponenteVariable: false,
      porcentajeFacturacion: 0,
      diaVencimiento: 10,
      moraTipo: "diaria",
      moraTasa: 0.005,
      depositoMonto: 0,
      depositoRecibidoEl: null,
    });
  });
});

describe("borradorDeRenovacion", () => {
  it("la renovacion lleva el mismo deposito, recibido cuando se recibio", () => {
    const conDeposito = { ...contrato, depositoMonto: 300000, depositoRecibidoEl: contrato.fechaInicio };
    const b = borradorDeRenovacion(conDeposito, local, locatario, sinIndices());
    expect(b.depositoMonto).toBe(300000);
    expect(b.depositoRecibidoEl).toBe(contrato.fechaInicio);
  });

  it("empieza al dia siguiente y dura lo mismo", () => {
    const b = borradorDeRenovacion(contrato, local, locatario, sinIndices());
    expect(b.fechaInicio).toBe("2026-11-01");
    expect(b.fechaFin).toBe("2028-10-31");
  });

  it("con un contrato que no empieza el dia 1", () => {
    const b = borradorDeRenovacion(
      { ...contrato, fechaInicio: "2024-11-16", fechaFin: "2026-11-15" },
      local,
      locatario,
      sinIndices(),
    );
    expect(b.fechaInicio).toBe("2026-11-16");
    expect(b.fechaFin).toBe("2028-11-15");
  });

  it("de un año que termina en febrero bisiesto, al febrero siguiente", () => {
    const b = borradorDeRenovacion(
      { ...contrato, fechaInicio: "2027-03-01", fechaFin: "2028-02-29" },
      local,
      locatario,
      sinIndices(),
    );
    expect(b.fechaFin).toBe("2029-02-28");
  });

  it("arranca con el alquiler del ultimo mes y el ancla en su mes de inicio", () => {
    const b = borradorDeRenovacion(contrato, local, locatario, sinIndices());
    // 350.000 con 12% cada 4 meses desde nov-2024: a oct-2026 van 5 ajustes (23 meses / 4).
    expect(b.alquilerBase).toBe(616819.59);
    expect(b.actualizacionMesAncla).toBe(11);
  });

  it("si falta el indice del ultimo mes, arranca con la base del viejo", () => {
    const ipc = { ...contrato, actualizacionTipo: "ipc" as const, actualizacionPorcentaje: 0 };
    expect(borradorDeRenovacion(ipc, local, locatario, sinIndices()).alquilerBase).toBe(350000);
  });

  it("sigue con el mismo inquilino, la misma mora y la misma actualizacion", () => {
    const b = borradorDeRenovacion(contrato, local, locatario, sinIndices());
    expect(b).toMatchObject({
      localId: "l1",
      locatarioId: "t1",
      moraTipo: "diaria",
      moraTasa: 0.005,
      actualizacionTipo: "fijo",
      actualizacionPeriodicidadMeses: 4,
      actualizacionPorcentaje: 0.12,
    });
  });
});
