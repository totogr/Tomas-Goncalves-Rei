import { describe, it, expect } from "vitest";
import { ocupacionDelPeriodo } from "./ocupacion";
import type { Contrato, Local } from "./tipos";

const local = (id: string): Local => ({
  id,
  codigo: id.toUpperCase(),
  descripcion: "Local",
  superficieM2: 40,
  coeficienteGastos: 0.2,
  propietarioId: "p1",
  grupoId: null,
  tipo: "local",
  direccion: "",
});

const contrato = (localId: string, inicio: string, fin: string): Contrato => ({
  id: `c-${localId}`,
  localId,
  locatarioId: "t1",
  fechaInicio: inicio,
  fechaFin: fin,
  alquilerBase: 100000,
  actualizacionPeriodicidadMeses: 0,
  actualizacionPorcentaje: 0,
  actualizacionMesAncla: 1,
  tieneComponenteVariable: false,
  porcentajeFacturacion: 0,
  diaVencimiento: 10,
  fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
});

const cinco = ["l1", "l2", "l3", "l4", "l5"].map(local);

describe("ocupacionDelPeriodo", () => {
  it("da 100% con todos los locales ocupados el mes entero", () => {
    const contratos = cinco.map((l) => contrato(l.id, "2025-01-01", "2027-12-31"));
    const r = ocupacionDelPeriodo(cinco, contratos, "2026-04");

    expect(r.diasOcupados).toBe(150); // 5 locales x 30 dias
    expect(r.diasDisponibles).toBe(150);
    expect(r.proporcion).toBe(1);
  });

  it("da 0% sin contratos", () => {
    const r = ocupacionDelPeriodo(cinco, [], "2026-04");
    expect(r.proporcion).toBe(0);
    expect(r.diasOcupados).toBe(0);
  });

  /*
    El caso que justifica medir por dias y no por locales: cuatro de cinco
    locales ocupados no es 80% si uno de ellos se fue a mitad de mes.
  */
  it("descuenta los dias del local que se va a mitad de mes", () => {
    const contratos = [
      contrato("l1", "2025-01-01", "2027-12-31"),
      contrato("l2", "2025-01-01", "2027-12-31"),
      contrato("l3", "2025-01-01", "2027-12-31"),
      contrato("l4", "2025-01-01", "2026-04-18"), // se va el 18
    ];
    const r = ocupacionDelPeriodo(cinco, contratos, "2026-04");

    expect(r.diasOcupados).toBe(3 * 30 + 18);
    expect(r.proporcion).toBeCloseTo(108 / 150, 5);
  });

  it("cuenta solo los dias posteriores al alta a mitad de mes", () => {
    const contratos = [contrato("l1", "2026-04-21", "2028-12-31")];
    const r = ocupacionDelPeriodo(cinco, contratos, "2026-04");
    // Del 21 al 30 inclusive son 10 dias.
    expect(r.diasOcupados).toBe(10);
  });

  it("ignora contratos que no tocan el periodo", () => {
    const contratos = [contrato("l1", "2024-01-01", "2024-12-31")];
    expect(ocupacionDelPeriodo(cinco, contratos, "2026-04").diasOcupados).toBe(0);
  });

  it("no rompe si no hay locales", () => {
    const r = ocupacionDelPeriodo([], [], "2026-04");
    expect(r.proporcion).toBe(0);
    expect(r.diasDisponibles).toBe(0);
  });

  /*
    Dos contratos sobre el mismo local en el mismo mes (uno se va, otro entra)
    es exactamente lo que pasa cuando se reemplaza un locatario. Los dias se
    suman, pero el local no puede estar ocupado mas dias de los que tiene el mes.
  */
  it("no cuenta mas dias que los del mes cuando se encadenan dos contratos", () => {
    const contratos = [
      contrato("l1", "2025-01-01", "2026-04-18"),
      contrato("l1", "2026-04-19", "2028-12-31"),
    ];
    const r = ocupacionDelPeriodo(cinco, contratos, "2026-04");
    expect(r.diasOcupados).toBe(30);
  });
});
