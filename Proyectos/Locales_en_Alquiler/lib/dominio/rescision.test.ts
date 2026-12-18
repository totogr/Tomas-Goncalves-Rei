import { describe, it, expect } from "vitest";
import { validarRescision, efectoDeRescision } from "./rescision";
import type { Contrato } from "./tipos";

const contrato: Contrato = {
  id: "c1",
  localId: "l1",
  locatarioId: "t1",
  fechaInicio: "2025-02-01",
  fechaFin: "2027-12-31",
  alquilerBase: 240000,
  actualizacionPeriodicidadMeses: 3,
  actualizacionPorcentaje: 0.08,
  actualizacionMesAncla: 2,
  tieneComponenteVariable: false,
  porcentajeFacturacion: 0,
  diaVencimiento: 5,
  fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
};

/** Un dia cualquiera con el contrato de arriba vigente. */
const HOY = "2026-01-15";

describe("validarRescision", () => {
  it("acepta una baja en el medio de la vigencia", () => {
    expect(validarRescision({ fechaFin: "2026-04-18" }, contrato, HOY)).toEqual({});
  });

  it("acepta que la baja sea el mismo dia en que arranco", () => {
    expect(validarRescision({ fechaFin: "2025-02-01" }, contrato, HOY)).toEqual({});
  });

  it("pide la fecha si no vino", () => {
    expect(validarRescision({ fechaFin: "" }, contrato, HOY).fechaFin).toBeDefined();
  });

  it("rechaza una fecha anterior al inicio del contrato", () => {
    const errores = validarRescision({ fechaFin: "2025-01-31" }, contrato, HOY);
    expect(errores.fechaFin).toContain("empezó");
  });

  /*
    Poner la fecha original no es dar de baja: es no hacer nada. Y una fecha
    posterior seria extender el contrato, que es otra operacion.
  */
  it("rechaza la fecha de fin ya pactada", () => {
    expect(
      validarRescision({ fechaFin: "2027-12-31" }, contrato, HOY).fechaFin,
    ).toBeDefined();
  });

  it("rechaza una fecha posterior a la pactada", () => {
    const errores = validarRescision({ fechaFin: "2028-06-30" }, contrato, HOY);
    expect(errores.fechaFin).toContain("anticipada");
  });

  it("rechaza dar de baja un contrato que ya termino", () => {
    const terminado: Contrato = { ...contrato, fechaFin: "2026-04-18" };
    const errores = validarRescision({ fechaFin: "2026-03-01" }, terminado, "2026-09-29");
    expect(errores.fechaFin).toContain("ya terminó");
  });

  it("acepta adelantar una baja que todavia no ocurrio", () => {
    const conBaja: Contrato = {
      ...contrato,
      fechaFin: "2026-10-20",
      fechaFinPactada: "2027-12-31",
    };
    expect(
      validarRescision({ fechaFin: "2026-10-05" }, conBaja, "2026-09-29"),
    ).toEqual({});
  });
});

describe("efectoDeRescision", () => {
  /*
    Este es el dato que hace visible el prorrateo ANTES de confirmar la baja:
    el ultimo mes no se cobra entero.
  */
  it("informa cuantos dias se liquidan en el ultimo mes", () => {
    const efecto = efectoDeRescision(contrato, "2026-04-18");
    expect(efecto.periodoFinal).toBe("2026-04");
    expect(efecto.diasQueSeLiquidan).toBe(18);
    expect(efecto.diasDelMes).toBe(30);
    expect(efecto.ultimoMesEsParcial).toBe(true);
  });

  it("avisa cuando el ultimo mes se cobra entero", () => {
    const efecto = efectoDeRescision(contrato, "2026-04-30");
    expect(efecto.diasQueSeLiquidan).toBe(30);
    expect(efecto.ultimoMesEsParcial).toBe(false);
  });

  it("cuenta los meses de contrato que quedan sin cumplir", () => {
    // De abril de 2026 a diciembre de 2027 hay 20 meses.
    expect(efectoDeRescision(contrato, "2026-04-18").mesesSinCumplir).toBe(20);
  });

  it("no cuenta meses sin cumplir si la baja es en el ultimo mes pactado", () => {
    expect(efectoDeRescision(contrato, "2027-12-10").mesesSinCumplir).toBe(0);
  });
});
