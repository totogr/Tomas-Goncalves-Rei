import { describe, it, expect } from "vitest";
import { buscarInquilinos, listarInquilinos } from "./inquilinos";
import type { Contrato, Local, Locatario } from "./tipos";

const inquilino = (id: string, razonSocial: string, cuit = ""): Locatario => ({
  id,
  razonSocial,
  cuit,
  email: "",
  telefono: "",
});

const propiedad = (id: string, codigo: string): Local => ({
  id,
  codigo,
  descripcion: "",
  superficieM2: 0,
  coeficienteGastos: 0,
  propietarioId: "p1",
  grupoId: null,
  tipo: "depto",
  direccion: "",
});

const contrato = (id: string, locatarioId: string, localId: string, desde: string, hasta: string): Contrato => ({
  id,
  localId,
  locatarioId,
  fechaInicio: desde,
  fechaFin: hasta,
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
});

const lucia = inquilino("t1", "Lucía Gómez", "27-11111111-1");
const pablo = inquilino("t2", "Pablo Díaz");
const ana = inquilino("t3", "Ana Ruiz");
const nadie = inquilino("t4", "Sin Contrato S.A.");

const locales = [propiedad("l1", "D-01"), propiedad("l2", "D-02"), propiedad("l3", "P-01")];
const contratos = [
  contrato("c1", "t1", "l1", "2025-01-01", "2026-12-31"), // vigente
  contrato("c2", "t2", "l2", "2026-11-01", "2028-10-31"), // empieza despues
  contrato("c3", "t3", "l3", "2024-01-01", "2026-08-31"), // termino
  contrato("c4", "t1", "l2", "2024-01-01", "2025-06-30"), // uno viejo de Lucia
];

const { activos, anteriores } = listarInquilinos({
  locatarios: [pablo, nadie, ana, lucia],
  contratos,
  locales,
  deudas: [
    { contratoId: "c1", saldo: 100000 },
    { contratoId: "c4", saldo: 50000 },
    { contratoId: "c3", saldo: 20000 },
  ],
  hoy: "2026-10-13",
});

describe("listarInquilinos", () => {
  it("activos: vigentes hoy o que empiezan despues, por nombre", () => {
    expect(activos.map((f) => f.locatario.id)).toEqual(["t1", "t2"]);
  });

  it("de un activo, solo las propiedades que alquila o va a alquilar", () => {
    expect(activos[0].propiedades).toEqual(["D-01"]);
  });

  it("la deuda suma la de todos sus contratos", () => {
    expect(activos[0].deuda).toBe(150000);
  });

  it("anteriores: con contratos terminados, el que se fue mas reciente primero; sin contratos, al final", () => {
    expect(anteriores.map((f) => f.locatario.id)).toEqual(["t3", "t4"]);
    expect(anteriores[0].ultimo).toEqual({ codigoLocal: "P-01", fechaFin: "2026-08-31" });
    expect(anteriores[0].deuda).toBe(20000);
    expect(anteriores[1].ultimo).toBeNull();
  });
});

describe("buscarInquilinos", () => {
  it("por nombre, sin mayusculas ni tildes", () => {
    expect(buscarInquilinos(activos, "lucia").map((f) => f.locatario.id)).toEqual(["t1"]);
  });

  it("por CUIT", () => {
    expect(buscarInquilinos(activos, "27-1111").map((f) => f.locatario.id)).toEqual(["t1"]);
  });

  it("por codigo de propiedad", () => {
    expect(buscarInquilinos(activos, "d-01").map((f) => f.locatario.id)).toEqual(["t1"]);
  });

  it("vacio: todos", () => {
    expect(buscarInquilinos(activos, "  ")).toEqual(activos);
  });
});
