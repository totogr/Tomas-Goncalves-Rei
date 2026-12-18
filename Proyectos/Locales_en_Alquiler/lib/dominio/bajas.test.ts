import { describe, it, expect } from "vitest";
import {
  activoElDia,
  activoEn,
  motivoParaNoDarDeBajaPropiedad,
  motivoParaNoDarDeBajaPropietario,
} from "./bajas";
import type { Contrato, GrupoGastos, Local, Locatario, Propietario } from "./tipos";

const d05: Local = {
  id: "l5",
  codigo: "D-05",
  descripcion: "",
  superficieM2: 40,
  coeficienteGastos: 0,
  propietarioId: "jorge",
  grupoId: null,
  tipo: "depto",
  direccion: "",
};

const jorge: Propietario = {
  id: "jorge",
  nombre: "Jorge Pérez",
  cuit: "",
  email: "",
  telefono: "",
  comisionPorcentaje: 0.03,
};

const contrato: Contrato = {
  id: "c1",
  localId: "l5",
  locatarioId: "t1",
  fechaInicio: "2026-01-01",
  fechaFin: "2026-12-31",
  alquilerBase: 100000,
  actualizacionPeriodicidadMeses: 0,
  actualizacionPorcentaje: 0,
  actualizacionMesAncla: 1,
  tieneComponenteVariable: false,
  porcentajeFacturacion: 0,
  diaVencimiento: 10,
  fechaFinPactada: null,
  actualizacionTipo: "fijo",
  moraTipo: "ninguna",
  moraTasa: 0,
};

const ana: Locatario = { id: "t1", razonSocial: "Ana Gómez", cuit: "", email: "", telefono: "" };
const grupo: GrupoGastos = { id: "g1", propietarioId: "jorge", nombre: "Edificio Sur", criterioProrrateo: "coeficiente" };

describe("activoEn", () => {
  it("sin baja esta activo siempre", () => {
    expect(activoEn(d05, "2030-01")).toBe(true);
  });

  it("sigue activo el mes de la baja y no el siguiente", () => {
    const dada = { ...d05, dadoDeBajaEl: "2026-10-15" };
    expect(activoEn(dada, "2026-10")).toBe(true);
    expect(activoEn(dada, "2026-11")).toBe(false);
  });
});

describe("activoElDia", () => {
  it("desde el dia de la baja ya no esta", () => {
    const dada = { ...d05, dadoDeBajaEl: "2026-10-15" };
    expect(activoElDia(dada, "2026-10-14")).toBe(true);
    expect(activoElDia(dada, "2026-10-15")).toBe(false);
  });
});

describe("motivoParaNoDarDeBajaPropiedad", () => {
  it("vacia y sin grupo se puede", () => {
    expect(motivoParaNoDarDeBajaPropiedad(d05, [], [], [], "2026-10-10")).toBeNull();
  });

  it("con un contrato que sigue despues de la fecha no se puede", () => {
    expect(motivoParaNoDarDeBajaPropiedad(d05, [contrato], [ana], [], "2026-10-10")).toBe(
      "Tiene el contrato de Ana Gómez hasta el 31-12-2026.",
    );
  });

  it("con un contrato que ya termino se puede", () => {
    expect(motivoParaNoDarDeBajaPropiedad(d05, [contrato], [ana], [], "2027-01-01")).toBeNull();
  });

  it("en un grupo de gastos no se puede", () => {
    expect(
      motivoParaNoDarDeBajaPropiedad({ ...d05, grupoId: "g1" }, [], [], [grupo], "2026-10-10"),
    ).toBe("Está en el grupo Edificio Sur: sacala del grupo primero, para que se reacomoden los coeficientes.");
  });
});

describe("motivoParaNoDarDeBajaPropietario", () => {
  it("sin propiedades activas se puede", () => {
    const dada = { ...d05, dadoDeBajaEl: "2026-10-01" };
    expect(motivoParaNoDarDeBajaPropietario(jorge, [dada], "2026-10-10")).toBeNull();
  });

  it("con propiedades activas no se puede, y dice cuales", () => {
    expect(motivoParaNoDarDeBajaPropietario(jorge, [d05], "2026-10-10")).toBe(
      "Tiene 1 propiedad sin dar de baja: D-05.",
    );
  });
});
