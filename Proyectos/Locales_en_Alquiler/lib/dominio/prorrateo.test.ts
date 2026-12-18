import { describe, it, expect } from "vitest";
import {
  diasVigentesEnPeriodo,
  factorProrrateo,
  totalGastosDelPeriodo,
  totalGastosPorGrupo,
  parteDeGastos,
  repartoDeGastos,
} from "./prorrateo";
import type { Contrato, Gasto, Local, Locatario } from "./tipos";

const contrato: Contrato = {
  id: "c1",
  localId: "l1",
  locatarioId: "t1",
  fechaInicio: "2026-01-01",
  fechaFin: "2027-12-31",
  alquilerBase: 100000,
  actualizacionPeriodicidadMeses: 0,
  actualizacionPorcentaje: 0,
  actualizacionMesAncla: 1,
  tieneComponenteVariable: false,
  porcentajeFacturacion: 0,
  diaVencimiento: 10,
  fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
};

describe("diasVigentesEnPeriodo", () => {
  it("cuenta el mes completo cuando el contrato lo abarca entero", () => {
    expect(diasVigentesEnPeriodo(contrato, "2026-03")).toBe(31);
  });

  it("cuenta desde el dia de inicio cuando arranca a mitad de mes", () => {
    const arrancaEl12 = { ...contrato, fechaInicio: "2026-03-12" };
    // Del 12 al 31 inclusive son 20 dias.
    expect(diasVigentesEnPeriodo(arrancaEl12, "2026-03")).toBe(20);
  });

  it("cuenta hasta el dia de fin cuando termina a mitad de mes", () => {
    const terminaEl10 = { ...contrato, fechaFin: "2026-03-10" };
    expect(diasVigentesEnPeriodo(terminaEl10, "2026-03")).toBe(10);
  });

  it("da 0 si el contrato todavia no empezo", () => {
    const arrancaDespues = { ...contrato, fechaInicio: "2026-05-01" };
    expect(diasVigentesEnPeriodo(arrancaDespues, "2026-03")).toBe(0);
  });

  it("da 0 si el contrato ya termino", () => {
    const yaTermino = { ...contrato, fechaFin: "2026-01-31" };
    expect(diasVigentesEnPeriodo(yaTermino, "2026-03")).toBe(0);
  });

  it("cuenta solo los dias del medio si empieza y termina en el mismo mes", () => {
    const cortito = {
      ...contrato,
      fechaInicio: "2026-03-10",
      fechaFin: "2026-03-20",
    };
    expect(diasVigentesEnPeriodo(cortito, "2026-03")).toBe(11);
  });
});

describe("factorProrrateo", () => {
  it("es 1 para un mes completo", () => {
    expect(factorProrrateo(contrato, "2026-03")).toBe(1);
  });

  it("es la fraccion de dias cuando arranca a mitad de mes", () => {
    const arrancaEl12 = { ...contrato, fechaInicio: "2026-03-12" };
    expect(factorProrrateo(arrancaEl12, "2026-03")).toBeCloseTo(20 / 31, 6);
  });

  it("es 0 si no estuvo vigente", () => {
    const yaTermino = { ...contrato, fechaFin: "2026-01-31" };
    expect(factorProrrateo(yaTermino, "2026-03")).toBe(0);
  });
});

describe("totalGastosDelPeriodo", () => {
  const gastos: Gasto[] = [
    { id: "g1", periodo: "2026-03", concepto: "Limpieza", monto: 50000, proveedor: "X", grupoId: "g1" },
    { id: "g2", periodo: "2026-03", concepto: "Seguridad", monto: 80000, proveedor: "Y", grupoId: "g1" },
    { id: "g3", periodo: "2026-04", concepto: "Limpieza", monto: 52000, proveedor: "X", grupoId: "g1" },
  ];

  it("suma solo los gastos del periodo pedido", () => {
    expect(totalGastosDelPeriodo(gastos, "2026-03")).toBe(130000);
  });

  it("da 0 si no hay gastos ese mes", () => {
    expect(totalGastosDelPeriodo(gastos, "2026-05")).toBe(0);
  });
});

describe("parteDeGastos", () => {
  const locales: Local[] = [
    { id: "l1", codigo: "L-01", descripcion: "", superficieM2: 30, coeficienteGastos: 0.5, propietarioId: "p1", grupoId: "g1", tipo: "local", direccion: "" },
    { id: "l2", codigo: "L-02", descripcion: "", superficieM2: 10, coeficienteGastos: 0.3, propietarioId: "p1", grupoId: "g1", tipo: "local", direccion: "" },
    { id: "l3", codigo: "L-03", descripcion: "", superficieM2: 10, coeficienteGastos: 0.2, propietarioId: "p1", grupoId: "g1", tipo: "local", direccion: "" },
  ];

  it("usa el coeficiente del local", () => {
    expect(parteDeGastos(locales[0], locales, 100000, "coeficiente")).toBe(50000);
  });

  it("reparte en partes iguales", () => {
    expect(parteDeGastos(locales[0], locales, 90000, "partes_iguales")).toBe(30000);
  });

  it("reparte por superficie", () => {
    // 30 de 50 m2 totales = 60%
    expect(parteDeGastos(locales[0], locales, 100000, "superficie")).toBe(60000);
  });

  it("redondea a dos decimales", () => {
    expect(parteDeGastos(locales[1], locales, 100000, "partes_iguales")).toBe(33333.33);
  });
});

describe("totalGastosPorGrupo", () => {
  /*
    El caso que motiva los grupos: una duena con dos deptos en dos edificios.
    Los dos pagan "Expensas", pero son expensas distintas y no se mezclan.
  */
  const gastos: Gasto[] = [
    { id: "a", periodo: "2026-03", concepto: "Expensas", monto: 95000, proveedor: "", grupoId: "rivadavia" },
    { id: "b", periodo: "2026-03", concepto: "Expensas", monto: 120000, proveedor: "", grupoId: "corrientes" },
    { id: "c", periodo: "2026-03", concepto: "Limpieza", monto: 15000, proveedor: "", grupoId: "rivadavia" },
    { id: "d", periodo: "2026-04", concepto: "Expensas", monto: 99000, proveedor: "", grupoId: "rivadavia" },
  ];

  it("suma cada grupo por separado aunque los conceptos se llamen igual", () => {
    const totales = totalGastosPorGrupo(gastos, "2026-03");
    expect(totales.get("rivadavia")).toBe(110000);
    expect(totales.get("corrientes")).toBe(120000);
  });

  it("solo cuenta los gastos del periodo pedido", () => {
    expect(totalGastosPorGrupo(gastos, "2026-04").get("rivadavia")).toBe(99000);
  });

  it("un grupo sin gastos en el periodo no figura", () => {
    expect(totalGastosPorGrupo(gastos, "2026-04").has("corrientes")).toBe(false);
  });
});

describe("repartoDeGastos", () => {
  const local = (id: string, coeficiente: number): Local => ({
    id,
    codigo: id.toUpperCase(),
    descripcion: "",
    superficieM2: 0,
    coeficienteGastos: coeficiente,
    propietarioId: "p1",
    grupoId: "g1",
    tipo: "local",
    direccion: "",
  });
  const l1 = local("l1", 0.6);
  const l2 = local("l2", 0.4);
  const espiga: Locatario = { id: "t1", razonSocial: "La Espiga", cuit: "", email: "", telefono: "" };
  const sur: Locatario = { id: "t2", razonSocial: "Panadería Sur", cuit: "", email: "", telefono: "" };
  const deL1 = { ...contrato, id: "c1", localId: "l1", locatarioId: "t1" };

  const reparto = (contratos: Contrato[]) =>
    repartoDeGastos({
      periodo: "2026-03",
      criterio: "coeficiente",
      locales: [l2, l1],
      contratos,
      locatarios: [espiga, sur],
      total: 100000,
    });

  it("la ocupada todo el mes lo paga entero su inquilino", () => {
    const [r1] = reparto([deL1]);
    expect(r1).toMatchObject({
      codigoLocal: "L1",
      fraccion: 0.6,
      parte: 60000,
      inquilino: "La Espiga",
      diasOcupada: 31,
      delInquilino: 60000,
      delDuenio: 0,
    });
  });

  it("la vacia queda toda a cargo del dueño", () => {
    const [, r2] = reparto([deL1]);
    expect(r2).toMatchObject({ inquilino: null, diasOcupada: 0, delInquilino: 0, delDuenio: 40000 });
  });

  it("la que se alquilo a mitad de mes paga sus dias y el resto es del dueño", () => {
    const desdeEl15 = { ...contrato, id: "c2", localId: "l2", locatarioId: "t2", fechaInicio: "2026-03-15" };
    const [, r2] = reparto([deL1, desdeEl15]);
    expect(r2).toMatchObject({ diasOcupada: 17, delInquilino: 21935.48, delDuenio: 18064.52 });
  });

  it("con dos contratos en el mes suma los dias y muestra los dos inquilinos", () => {
    const hastaEl10 = { ...deL1, fechaFin: "2026-03-10" };
    const desdeEl11 = { ...contrato, id: "c3", localId: "l1", locatarioId: "t2", fechaInicio: "2026-03-11" };
    const [r1] = reparto([hastaEl10, desdeEl11]);
    expect(r1).toMatchObject({
      inquilino: "La Espiga / Panadería Sur",
      diasOcupada: 31,
      delInquilino: 60000,
      delDuenio: 0,
    });
  });

  it("sin gastos todo da cero", () => {
    const sinGastos = repartoDeGastos({
      periodo: "2026-03",
      criterio: "coeficiente",
      locales: [l1],
      contratos: [deL1],
      locatarios: [espiga],
      total: 0,
    });
    expect(sinGastos[0]).toMatchObject({ fraccion: 0, parte: 0, delInquilino: 0, delDuenio: 0 });
  });
});
