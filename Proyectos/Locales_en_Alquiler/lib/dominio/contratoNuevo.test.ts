import { describe, it, expect } from "vitest";
import { validarContrato, validarEdicion, type BorradorContrato } from "./contratoNuevo";

/** Un borrador valido. Cada test rompe un solo campo. */
const valido: BorradorContrato = {
  localId: "l1",
  rubro: "Bazar",
  locatarioId: "t1",
  razonSocial: "",
  cuit: "",
  email: "",
  telefono: "",
  fechaInicio: "2026-05-01",
  fechaFin: "2028-04-30",
  alquilerBase: 250000,
  actualizacionPeriodicidadMeses: 6,
  actualizacionPorcentaje: 0.15,
  actualizacionMesAncla: 5,
  tieneComponenteVariable: false,
  porcentajeFacturacion: 0,
  diaVencimiento: 10,
  actualizacionTipo: "fijo",
  moraTipo: "mensual",
  moraTasa: 0.05,
};

describe("validarContrato", () => {
  it("no encuentra errores en un borrador completo", () => {
    expect(validarContrato(valido, [])).toEqual({});
  });

  it("exige elegir un local", () => {
    const errores = validarContrato({ ...valido, localId: "" }, []);
    expect(errores.localId).toBeDefined();
  });

  it("exige el rubro: el local deja de estar disponible y hay que decir de que es", () => {
    const errores = validarContrato({ ...valido, rubro: "" }, []);
    expect(errores.rubro).toBeDefined();
  });
});

describe("validarContrato - locatario", () => {
  it("acepta un locatario nuevo con razon social", () => {
    const errores = validarContrato(
      { ...valido, locatarioId: "", razonSocial: "Nueva Empresa S.R.L." },
      [],
    );
    expect(errores).toEqual({});
  });

  it("exige razon social si no se eligio un locatario existente", () => {
    const errores = validarContrato({ ...valido, locatarioId: "" }, []);
    expect(errores.razonSocial).toBeDefined();
  });

  it("rechaza un CUIT que no tiene 11 digitos", () => {
    const errores = validarContrato(
      { ...valido, locatarioId: "", razonSocial: "Test S.A.", cuit: "30-123-4" },
      [],
    );
    expect(errores.cuit).toBeDefined();
  });

  it("acepta el CUIT con guiones", () => {
    const errores = validarContrato(
      { ...valido, locatarioId: "", razonSocial: "Test S.A.", cuit: "30-71234567-8" },
      [],
    );
    expect(errores.cuit).toBeUndefined();
  });

  it("rechaza un email sin arroba", () => {
    const errores = validarContrato(
      { ...valido, locatarioId: "", razonSocial: "Test S.A.", email: "hola.com" },
      [],
    );
    expect(errores.email).toBeDefined();
  });
});

describe("validarContrato - fechas", () => {
  it("exige la fecha de inicio", () => {
    expect(validarContrato({ ...valido, fechaInicio: "" }, []).fechaInicio).toBeDefined();
  });

  it("rechaza que el fin sea anterior al inicio", () => {
    const errores = validarContrato(
      { ...valido, fechaInicio: "2026-05-01", fechaFin: "2026-04-30" },
      [],
    );
    expect(errores.fechaFin).toBeDefined();
  });

  it("rechaza que el fin sea el mismo dia que el inicio", () => {
    const errores = validarContrato(
      { ...valido, fechaInicio: "2026-05-01", fechaFin: "2026-05-01" },
      [],
    );
    expect(errores.fechaFin).toBeDefined();
  });
});

describe("validarContrato - montos", () => {
  it("rechaza un alquiler de cero", () => {
    expect(validarContrato({ ...valido, alquilerBase: 0 }, []).alquilerBase).toBeDefined();
  });

  it("rechaza un alquiler negativo", () => {
    expect(validarContrato({ ...valido, alquilerBase: -1 }, []).alquilerBase).toBeDefined();
  });

  it("rechaza el dia de vencimiento 0", () => {
    expect(validarContrato({ ...valido, diaVencimiento: 0 }, []).diaVencimiento).toBeDefined();
  });

  it("rechaza el dia de vencimiento 32", () => {
    expect(validarContrato({ ...valido, diaVencimiento: 32 }, []).diaVencimiento).toBeDefined();
  });
});

describe("validarContrato - actualizacion", () => {
  it("acepta un contrato sin actualizacion", () => {
    const errores = validarContrato(
      {
        ...valido,
        actualizacionPeriodicidadMeses: 0,
        actualizacionPorcentaje: 0,
      },
      [],
    );
    expect(errores).toEqual({});
  });

  it("exige un porcentaje si hay periodicidad", () => {
    const errores = validarContrato({ ...valido, actualizacionPorcentaje: 0 }, []);
    expect(errores.actualizacionPorcentaje).toBeDefined();
  });

  it("rechaza un aumento mayor al 500%: seguro cargaron 15 en vez de 0,15", () => {
    const errores = validarContrato({ ...valido, actualizacionPorcentaje: 15 }, []);
    expect(errores.actualizacionPorcentaje).toBeDefined();
  });

  it("rechaza una periodicidad negativa", () => {
    const errores = validarContrato(
      { ...valido, actualizacionPeriodicidadMeses: -6 },
      [],
    );
    expect(errores.actualizacionPeriodicidadMeses).toBeDefined();
  });

  it("rechaza un mes ancla fuera del calendario", () => {
    expect(
      validarContrato({ ...valido, actualizacionMesAncla: 13 }, []).actualizacionMesAncla,
    ).toBeDefined();
  });
});

describe("validarContrato - componente variable", () => {
  it("exige el porcentaje de facturacion si tiene componente variable", () => {
    const errores = validarContrato(
      { ...valido, tieneComponenteVariable: true, porcentajeFacturacion: 0 },
      [],
    );
    expect(errores.porcentajeFacturacion).toBeDefined();
  });

  it("acepta el 5% de facturacion", () => {
    const errores = validarContrato(
      { ...valido, tieneComponenteVariable: true, porcentajeFacturacion: 0.05 },
      [],
    );
    expect(errores).toEqual({});
  });

  it("rechaza un porcentaje de facturacion mayor al 100%", () => {
    const errores = validarContrato(
      { ...valido, tieneComponenteVariable: true, porcentajeFacturacion: 1.5 },
      [],
    );
    expect(errores.porcentajeFacturacion).toBeDefined();
  });

  it("ignora el porcentaje si el contrato no tiene componente variable", () => {
    const errores = validarContrato(
      { ...valido, tieneComponenteVariable: false, porcentajeFacturacion: 99 },
      [],
    );
    expect(errores.porcentajeFacturacion).toBeUndefined();
  });
});

describe("validarContrato - solapamiento con contratos del mismo local", () => {
  const ocupado = [{ fechaInicio: "2025-01-01", fechaFin: "2026-12-31" }];

  it("rechaza un contrato que arranca mientras hay otro vigente", () => {
    const errores = validarContrato(valido, ocupado);
    expect(errores.fechaInicio).toBeDefined();
  });

  it("acepta un contrato que arranca despues de que termina el anterior", () => {
    const errores = validarContrato(
      { ...valido, fechaInicio: "2027-01-01", fechaFin: "2029-12-31" },
      ocupado,
    );
    expect(errores).toEqual({});
  });

  it("rechaza un contrato que envuelve al anterior", () => {
    const errores = validarContrato(
      { ...valido, fechaInicio: "2024-01-01", fechaFin: "2030-12-31" },
      ocupado,
    );
    expect(errores.fechaInicio).toBeDefined();
  });

  it("acepta el dia siguiente al fin del anterior", () => {
    const errores = validarContrato(
      { ...valido, fechaInicio: "2026-12-31", fechaFin: "2028-01-01" },
      [{ fechaInicio: "2025-01-01", fechaFin: "2026-12-30" }],
    );
    expect(errores).toEqual({});
  });
});

describe("validarContrato - actualizacion por indice", () => {
  it("con IPC no pide porcentaje", () => {
    const errores = validarContrato(
      { ...valido, actualizacionTipo: "ipc", actualizacionPorcentaje: 0 },
      [],
    );
    expect(errores).toEqual({});
  });

  it("rechaza un tipo desconocido", () => {
    const errores = validarContrato(
      { ...valido, actualizacionTipo: "uva" as never },
      [],
    );
    expect(errores.actualizacionTipo).toBe("Elegí cómo se actualiza el alquiler.");
  });
});

describe("validarContrato - mora", () => {
  it("sin mora no mira la tasa", () => {
    expect(validarContrato({ ...valido, moraTipo: "ninguna", moraTasa: 0 }, [])).toEqual({});
  });

  it("la mensual va de mas de 0 a 20%", () => {
    expect(validarContrato({ ...valido, moraTasa: 0 }, []).moraTasa).toBe(
      "La mora mensual tiene que ser mayor a 0 y no más del 20%.",
    );
    expect(validarContrato({ ...valido, moraTasa: 0.25 }, []).moraTasa).toBeDefined();
    expect(validarContrato({ ...valido, moraTasa: 0.2 }, [])).toEqual({});
  });

  it("la diaria va de mas de 0 a 2%", () => {
    const diaria = { ...valido, moraTipo: "diaria" as const };
    expect(validarContrato({ ...diaria, moraTasa: 0.005 }, [])).toEqual({});
    expect(validarContrato({ ...diaria, moraTasa: 0.05 }, []).moraTasa).toBe(
      "El punitorio diario tiene que ser mayor a 0 y no más del 2%. Revisá que no sobre un cero.",
    );
  });

  it("rechaza un tipo de mora desconocido", () => {
    expect(
      validarContrato({ ...valido, moraTipo: "anual" as never }, []).moraTipo,
    ).toBe("Elegí cómo se cobra la mora.");
  });
});

describe("validarEdicion", () => {
  const conDatos = { ...valido, razonSocial: "Bazar S.A." };

  it("no pide propiedad ni rubro", () => {
    expect(validarEdicion({ ...conDatos, localId: "", rubro: "" }, [])).toEqual({});
  });

  it("valida siempre los datos del inquilino", () => {
    const errores = validarEdicion({ ...valido, razonSocial: "", cuit: "123" }, []);
    // Al editar no hay lista de inquilinos: no se sugiere elegir otro.
    expect(errores.razonSocial).toBe("Poné la razón social del inquilino.");
    expect(errores.cuit).toBeDefined();
  });

  it("controla el solapamiento contra los otros contratos que le pasan", () => {
    const otro = { fechaInicio: "2027-01-01", fechaFin: "2029-12-31" };
    expect(validarEdicion(conDatos, [otro]).fechaInicio).toBeDefined();
    expect(validarEdicion(conDatos, [])).toEqual({});
  });
});

describe("deposito", () => {
  it("el deposito no puede ser negativo", () => {
    expect(validarContrato({ ...valido, depositoMonto: -1 }, []).depositoMonto).toBe(
      "El depósito no puede ser negativo.",
    );
    expect(validarContrato({ ...valido, depositoMonto: 0 }, []).depositoMonto).toBeUndefined();
  });
});
