import { describe, it, expect } from "vitest";
import {
  errorDeComision,
  validarGrupo,
  validarPropiedad,
  validarPropietario,
  type BorradorGrupo,
} from "./propietarios";
import type { Local } from "./tipos";

function propiedad(datos: Partial<Local>): Local {
  return {
    id: "d1",
    codigo: "D-01",
    descripcion: "",
    superficieM2: 40,
    coeficienteGastos: 0,
    propietarioId: "marta",
    grupoId: null,
    tipo: "depto",
    direccion: "",
    ...datos,
  };
}

describe("validarPropietario", () => {
  const valido = { nombre: "Marta Ríos", cuit: "", email: "", telefono: "", comisionPorcentaje: 0.05 };

  it("acepta un propietario con nombre y comision", () => {
    expect(validarPropietario(valido)).toEqual({});
  });

  it("pide el nombre", () => {
    expect(validarPropietario({ ...valido, nombre: "  " }).nombre).toBeDefined();
  });

  it("rechaza una comision fuera de 0 a 100%", () => {
    expect(validarPropietario({ ...valido, comisionPorcentaje: 1.5 }).comisionPorcentaje).toBeDefined();
    expect(validarPropietario({ ...valido, comisionPorcentaje: -0.01 }).comisionPorcentaje).toBeDefined();
  });

  it("rechaza una comision que no vino", () => {
    expect(errorDeComision(NaN)).not.toBeNull();
  });

  it("acepta comision 0", () => {
    expect(errorDeComision(0)).toBeNull();
  });
});

describe("validarPropiedad", () => {
  const valida = { codigo: "D-05", tipo: "depto", direccion: "Av. Corrientes 1234 6°B", descripcion: "", superficieM2: 45 };

  it("acepta una propiedad nueva", () => {
    expect(validarPropiedad(valida, ["D-01", "L-01"])).toEqual({});
  });

  it("pide el codigo", () => {
    expect(validarPropiedad({ ...valida, codigo: "" }, []).codigo).toBeDefined();
  });

  it("rechaza un codigo repetido, sin mirar mayusculas", () => {
    const errores = validarPropiedad({ ...valida, codigo: "d-01" }, ["D-01"]);
    expect(errores.codigo).toContain("Ya hay");
  });

  it("rechaza un tipo que no existe", () => {
    expect(validarPropiedad({ ...valida, tipo: "cochera" }, []).tipo).toBeDefined();
  });

  it("no confunde el tipo con una propiedad de los objetos", () => {
    expect(validarPropiedad({ ...valida, tipo: "toString" }, []).tipo).toBeDefined();
  });

  it("rechaza una superficie negativa", () => {
    expect(validarPropiedad({ ...valida, superficieM2: -1 }, []).superficieM2).toBeDefined();
  });
});

describe("validarGrupo", () => {
  const d1 = propiedad({ id: "d1", codigo: "D-01" });
  const d2 = propiedad({ id: "d2", codigo: "D-02" });
  const deJorge = propiedad({ id: "d4", codigo: "D-04", propietarioId: "jorge" });
  const enOtro = propiedad({ id: "d3", codigo: "D-03", grupoId: "corrientes" });
  const locales = [d1, d2, deJorge, enOtro];

  function grupo(datos: Partial<BorradorGrupo>): BorradorGrupo {
    return {
      id: null,
      propietarioId: "marta",
      nombre: "Edificio Rivadavia 2450",
      criterio: "partes_iguales",
      propiedades: [{ localId: "d1", coeficiente: 0 }],
      ...datos,
    };
  }

  it("acepta un grupo de una sola propiedad", () => {
    expect(validarGrupo(grupo({}), locales)).toEqual({});
  });

  it("pide el nombre", () => {
    expect(validarGrupo(grupo({ nombre: "" }), locales).nombre).toBeDefined();
  });

  it("rechaza un criterio que no existe", () => {
    expect(validarGrupo(grupo({ criterio: "a ojo" }), locales).criterio).toBeDefined();
  });

  it("pide al menos una propiedad", () => {
    expect(validarGrupo(grupo({ propiedades: [] }), locales).propiedades).toBeDefined();
  });

  it("no deja agrupar propiedades de otro propietario", () => {
    const errores = validarGrupo(grupo({ propiedades: [{ localId: "d4", coeficiente: 0 }] }), locales);
    expect(errores.propiedades).toContain("mismo propietario");
  });

  it("no deja poner una propiedad que ya esta en otro grupo", () => {
    const errores = validarGrupo(grupo({ propiedades: [{ localId: "d3", coeficiente: 0 }] }), locales);
    expect(errores.propiedades).toContain("D-03");
  });

  it("al editar un grupo, sus propias propiedades no cuentan como de otro grupo", () => {
    const errores = validarGrupo(
      grupo({ id: "corrientes", propiedades: [{ localId: "d3", coeficiente: 0 }] }),
      locales,
    );
    expect(errores).toEqual({});
  });

  it("con coeficientes, tienen que sumar 100%", () => {
    const errores = validarGrupo(
      grupo({
        criterio: "coeficiente",
        propiedades: [
          { localId: "d1", coeficiente: 0.6 },
          { localId: "d2", coeficiente: 0.3 },
        ],
      }),
      locales,
    );
    expect(errores.propiedades).toContain("90.00%");
  });

  it("con coeficientes que suman 100% lo acepta", () => {
    const errores = validarGrupo(
      grupo({
        criterio: "coeficiente",
        propiedades: [
          { localId: "d1", coeficiente: 0.6 },
          { localId: "d2", coeficiente: 0.4 },
        ],
      }),
      locales,
    );
    expect(errores).toEqual({});
  });

  it("sin criterio de coeficiente no mira los coeficientes", () => {
    const errores = validarGrupo(
      grupo({ propiedades: [{ localId: "d1", coeficiente: NaN }, { localId: "d2", coeficiente: NaN }] }),
      locales,
    );
    expect(errores).toEqual({});
  });
});
