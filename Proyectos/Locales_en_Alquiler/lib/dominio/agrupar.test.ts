import { describe, it, expect } from "vitest";
import { agruparPorPropietario, propietarioElegido, soloDe } from "./agrupar";
import type { Propietario } from "./tipos";

function propietario(id: string, nombre: string): Propietario {
  return { id, nombre, cuit: "", email: "", telefono: "", comisionPorcentaje: 0.05 };
}

const marta = propietario("marta", "Marta Ríos");
const jorge = propietario("jorge", "Jorge Pérez");
const ana = propietario("ana", "Ana Gómez");

type Fila = { codigo: string; duenio: string };
const filas: Fila[] = [
  { codigo: "D-01", duenio: "marta" },
  { codigo: "D-04", duenio: "jorge" },
  { codigo: "D-02", duenio: "marta" },
  { codigo: "P-01", duenio: "jorge" },
];
const duenio = (f: Fila) => f.duenio;

describe("soloDe", () => {
  it("sin filtro devuelve todas", () => {
    expect(soloDe(filas, duenio, null)).toEqual(filas);
  });

  it("con filtro, solo las de ese propietario", () => {
    expect(soloDe(filas, duenio, "jorge").map((f) => f.codigo)).toEqual(["D-04", "P-01"]);
  });
});

describe("agruparPorPropietario", () => {
  it("un bloque por propietario, ordenado por nombre, respetando el orden de las filas", () => {
    const bloques = agruparPorPropietario(filas, duenio, [marta, jorge]);
    expect(bloques.map((b) => b.propietario.nombre)).toEqual(["Jorge Pérez", "Marta Ríos"]);
    expect(bloques[1].items.map((f) => f.codigo)).toEqual(["D-01", "D-02"]);
  });

  it("un propietario sin filas no tiene bloque", () => {
    const bloques = agruparPorPropietario(filas, duenio, [marta, jorge, ana]);
    expect(bloques.map((b) => b.propietario.id)).toEqual(["jorge", "marta"]);
  });

  it("sin filas no hay bloques", () => {
    expect(agruparPorPropietario([], duenio, [marta])).toEqual([]);
  });
});

describe("propietarioElegido", () => {
  it("el id guardado, si es de un propietario de la cuenta", () => {
    expect(propietarioElegido("jorge", [marta, jorge])).toBe("jorge");
  });

  it("sin cookie, o con un id de otra cuenta o borrado, es Todos", () => {
    expect(propietarioElegido(undefined, [marta])).toBeNull();
    expect(propietarioElegido("", [marta])).toBeNull();
    expect(propietarioElegido("jorge", [marta])).toBeNull();
  });
});
