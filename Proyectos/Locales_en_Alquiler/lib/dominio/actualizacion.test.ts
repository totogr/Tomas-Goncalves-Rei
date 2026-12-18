import { describe, it, expect } from "vitest";
import {
  leTocaActualizar,
  cantidadActualizaciones,
  alquilerVigente,
  proximaActualizacion,
  ajustesAplicados,
  indiceDelAjuste,
} from "./actualizacion";
import type { Contrato, Indices } from "./tipos";
import { sinIndices } from "./indices";

/** Contrato base: arranca en enero 2026, sube 10% cada 6 meses. */
const contrato: Contrato = {
  id: "c1",
  localId: "l1",
  locatarioId: "t1",
  fechaInicio: "2026-01-01",
  fechaFin: "2027-12-31",
  alquilerBase: 100000,
  actualizacionPeriodicidadMeses: 6,
  actualizacionPorcentaje: 0.1,
  actualizacionMesAncla: 1,
  tieneComponenteVariable: false,
  porcentajeFacturacion: 0,
  diaVencimiento: 10,
  fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
};

const SIN_INDICES = sinIndices();
/** El monto, o null si falta un indice. */
const vigente = (c: Contrato, p: string, indices: Indices = SIN_INDICES) =>
  alquilerVigente(c, p, indices).monto;

describe("leTocaActualizar", () => {
  it("no le toca en el mes ancla (es el arranque)", () => {
    expect(leTocaActualizar(contrato, "2026-01")).toBe(false);
  });

  it("le toca a los 6 meses del ancla", () => {
    expect(leTocaActualizar(contrato, "2026-07")).toBe(true);
  });

  it("no le toca en los meses intermedios", () => {
    expect(leTocaActualizar(contrato, "2026-04")).toBe(false);
  });

  it("le toca de nuevo a los 12 meses", () => {
    expect(leTocaActualizar(contrato, "2027-01")).toBe(true);
  });

  it("nunca le toca si la periodicidad es 0", () => {
    const sinActualizacion = { ...contrato, actualizacionPeriodicidadMeses: 0 };
    expect(leTocaActualizar(sinActualizacion, "2026-07")).toBe(false);
  });

  it("no le toca antes del mes ancla", () => {
    expect(leTocaActualizar(contrato, "2025-12")).toBe(false);
  });
});

describe("cantidadActualizaciones", () => {
  it("es 0 en el mes ancla", () => {
    expect(cantidadActualizaciones(contrato, "2026-01")).toBe(0);
  });

  it("es 0 antes de la primera actualizacion", () => {
    expect(cantidadActualizaciones(contrato, "2026-06")).toBe(0);
  });

  it("es 1 al cumplirse el primer periodo", () => {
    expect(cantidadActualizaciones(contrato, "2026-07")).toBe(1);
  });

  it("sigue siendo 1 en los meses intermedios", () => {
    expect(cantidadActualizaciones(contrato, "2026-11")).toBe(1);
  });

  it("es 2 al cumplirse el segundo periodo", () => {
    expect(cantidadActualizaciones(contrato, "2027-01")).toBe(2);
  });
});

describe("alquilerVigente", () => {
  it("es el base antes de la primera actualizacion", () => {
    expect(vigente(contrato, "2026-03")).toBe(100000);
  });

  it("aplica un aumento del 10% tras el primer periodo", () => {
    expect(vigente(contrato, "2026-07")).toBe(110000);
  });

  it("los aumentos son compuestos, no lineales", () => {
    // 100000 * 1.1 * 1.1 = 121000, no 120000
    expect(vigente(contrato, "2027-01")).toBe(121000);
  });

  it("no cambia si la periodicidad es 0", () => {
    const sinActualizacion = { ...contrato, actualizacionPeriodicidadMeses: 0 };
    expect(vigente(sinActualizacion, "2027-06")).toBe(100000);
  });

  it("redondea a dos decimales", () => {
    const raro = { ...contrato, alquilerBase: 33333, actualizacionPorcentaje: 0.07 };
    expect(vigente(raro, "2026-07")).toBe(35666.31);
  });
});

describe("proximaActualizacion", () => {
  /*
    El contrato base sube 10% cada 6 meses, anclado en enero de 2026.
    Ajusta entonces en 2026-07, 2027-01, 2027-07.
  */
  it("encuentra el proximo ajuste posterior al periodo dado", () => {
    const proxima = proximaActualizacion(contrato, "2026-03", SIN_INDICES);
    expect(proxima?.periodo).toBe("2026-07");
  });

  it("no devuelve el mes en curso aunque le toque ajustar", () => {
    // Parados en julio, el proximo ya es enero: el de julio es el de hoy.
    expect(proximaActualizacion(contrato, "2026-07", SIN_INDICES)?.periodo).toBe("2027-01");
  });

  it("informa de cuanto a cuanto pasa el alquiler", () => {
    const proxima = proximaActualizacion(contrato, "2026-03", SIN_INDICES);
    // En marzo todavia esta la base; en julio va el primer 10%.
    expect(proxima?.alquilerActual).toBe(100000);
    expect(proxima?.alquilerNuevo).toBe(110000);
  });

  it("devuelve null si el contrato no se actualiza nunca", () => {
    const sinAjuste = { ...contrato, actualizacionPeriodicidadMeses: 0 };
    expect(proximaActualizacion(sinAjuste, "2026-03", SIN_INDICES)).toBeNull();
  });

  /*
    Un contrato que se da de baja antes de su proximo ajuste no vuelve a
    actualizar: mostrar una suba que no va a pasar confunde.
  */
  it("devuelve null si el ajuste caeria despues del fin del contrato", () => {
    const terminaEnMayo = { ...contrato, fechaFin: "2026-05-31" };
    expect(proximaActualizacion(terminaEnMayo, "2026-03", SIN_INDICES)).toBeNull();
  });

  it("acepta un ajuste que cae en el mismo mes en que termina", () => {
    const terminaEnJulio = { ...contrato, fechaFin: "2026-07-31" };
    expect(proximaActualizacion(terminaEnJulio, "2026-03", SIN_INDICES)?.periodo).toBe("2026-07");
  });
});

describe("alquilerVigente · por indice", () => {
  /*
    El criterio de la tarjeta: IPC trimestral con ancla en julio 2026. El
    ajuste de octubre compara el IPC de agosto con el de mayo (dos meses antes
    de cada uno): tres meses de inflacion.
  */
  const ipc: Contrato = {
    ...contrato,
    fechaInicio: "2026-07-01",
    fechaFin: "2028-06-30",
    actualizacionTipo: "ipc",
    actualizacionPeriodicidadMeses: 3,
    actualizacionPorcentaje: 0,
    actualizacionMesAncla: 7,
  };
  const indices: Indices = {
    ipc: new Map([["2026-05", 1000], ["2026-08", 1075], ["2026-11", 1150]]),
    icl: new Map(),
  };

  it("antes del primer ajuste rige la base, sin mirar indices", () => {
    expect(alquilerVigente(ipc, "2026-09", SIN_INDICES)).toEqual({ monto: 100000, falta: null });
  });

  it("ajusta con indice(ajuste - 2) / indice(ancla - 2)", () => {
    expect(vigente(ipc, "2026-10", indices)).toBe(107500);
    expect(vigente(ipc, "2026-12", indices)).toBe(107500);
  });

  it("cada ajuste mide contra la misma base", () => {
    expect(vigente(ipc, "2027-01", indices)).toBe(115000);
  });

  it("si falta un indice, dice cual", () => {
    expect(alquilerVigente(ipc, "2027-04", indices)).toEqual({
      monto: null,
      falta: { tipo: "ipc", periodo: "2027-02" },
    });
  });

  it("usa la tabla de su indice y no la otra", () => {
    const icl = { ...ipc, actualizacionTipo: "icl" as const };
    expect(alquilerVigente(icl, "2026-10", indices).falta).toEqual({ tipo: "icl", periodo: "2026-05" });
  });

  it("proximaActualizacion avisa el indice que falta", () => {
    const proxima = proximaActualizacion(ipc, "2027-01", indices);
    expect(proxima).toEqual({
      periodo: "2027-04",
      alquilerActual: 115000,
      alquilerNuevo: null,
      falta: { tipo: "ipc", periodo: "2027-02" },
    });
  });
});

describe("ajustesAplicados", () => {
  it("en un contrato vigente, los del periodo", () => {
    expect(ajustesAplicados(contrato, "2027-01")).toBe(2);
  });

  it("en uno que termino, solo hasta su fin", () => {
    const terminado = { ...contrato, fechaFin: "2026-08-18" };
    expect(ajustesAplicados(terminado, "2027-09")).toBe(1);
  });
});

describe("mes de referencia anterior o posterior al inicio", () => {
  /*
    El mes de referencia marca en que meses ajusta ("cada 6 meses desde enero":
    enero y julio), no un aumento que haya que cobrar antes de empezar.
  */
  it("no cuenta ajustes anteriores al inicio del contrato", () => {
    // Empieza en julio 2024, ajusta en enero y julio: el primero es enero 2025.
    const c = { ...contrato, fechaInicio: "2024-07-01", actualizacionMesAncla: 1 };
    expect(cantidadActualizaciones(c, "2024-07")).toBe(0);
    expect(leTocaActualizar(c, "2024-07")).toBe(false);
    expect(leTocaActualizar(c, "2025-01")).toBe(true);
    expect(cantidadActualizaciones(c, "2025-01")).toBe(1);
  });

  it("un alta de septiembre con referencia en enero arranca sin aumentos", () => {
    const c = {
      ...contrato,
      fechaInicio: "2026-09-30",
      actualizacionPeriodicidadMeses: 3,
      actualizacionMesAncla: 1,
    };
    expect(cantidadActualizaciones(c, "2026-09")).toBe(0);
    // Enero, abril, julio, octubre: el primero despues de septiembre es octubre.
    expect(proximaActualizacion(c, "2026-09", SIN_INDICES)?.periodo).toBe("2026-10");
  });

  it("con la referencia despues del inicio, ajusta en los meses que le tocan", () => {
    // Trimestral desde julio: julio, octubre, enero, abril. Empezo en enero.
    const c = {
      ...contrato,
      fechaInicio: "2026-01-01",
      actualizacionPeriodicidadMeses: 3,
      actualizacionMesAncla: 7,
    };
    expect(leTocaActualizar(c, "2026-04")).toBe(true);
    expect(cantidadActualizaciones(c, "2026-07")).toBe(2);
  });

  it("por indice, el primer ajuste mide desde el mes de inicio", () => {
    const c: Contrato = {
      ...contrato,
      fechaInicio: "2026-09-01",
      actualizacionTipo: "ipc",
      actualizacionPeriodicidadMeses: 3,
      actualizacionPorcentaje: 0,
      actualizacionMesAncla: 1,
    };
    // Ajusta en octubre: IPC de agosto contra el de julio (dos meses antes del inicio).
    const indices: Indices = {
      ipc: new Map([["2026-07", 1000], ["2026-08", 1030]]),
      icl: new Map(),
    };
    expect(vigente(c, "2026-10", indices)).toBe(103000);
  });
});

describe("indiceDelAjuste", () => {
  const icl: Contrato = {
    ...contrato,
    fechaInicio: "2025-10-01",
    actualizacionTipo: "icl",
    actualizacionPeriodicidadMeses: 12,
    actualizacionMesAncla: 10,
  };
  const ipc: Contrato = {
    ...contrato,
    fechaInicio: "2026-02-01",
    actualizacionTipo: "ipc",
    actualizacionPeriodicidadMeses: 3,
    actualizacionMesAncla: 2,
  };

  it("el aumento de octubre por ICL usa el de agosto", () => {
    expect(indiceDelAjuste(icl, "2026-10")).toEqual({ tipo: "icl", periodo: "2026-08" });
  });

  it("el aumento de noviembre por IPC usa el de septiembre", () => {
    expect(indiceDelAjuste(ipc, "2026-11")).toEqual({ tipo: "ipc", periodo: "2026-09" });
  });

  it("entre dos aumentos dice el del ultimo que se aplico", () => {
    expect(indiceDelAjuste(ipc, "2026-12")).toEqual({ tipo: "ipc", periodo: "2026-09" });
  });

  it("antes del primer aumento no usa ninguno", () => {
    expect(indiceDelAjuste(ipc, "2026-03")).toBeNull();
  });

  it("por porcentaje fijo no usa indice", () => {
    expect(indiceDelAjuste(contrato, "2026-07")).toBeNull();
  });
});
