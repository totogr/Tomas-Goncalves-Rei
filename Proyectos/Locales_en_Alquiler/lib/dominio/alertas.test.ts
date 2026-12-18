import { describe, it, expect } from "vitest";
import { detectarAlertas, type EntradaAlertas } from "./alertas";
import type { Contrato, Local } from "./tipos";
import { sinIndices } from "./indices";

const HOY = "2026-09-21";

function local(id: string, codigo: string): Local {
  return {
    id,
    codigo,
    descripcion: "",
    superficieM2: 0,
    coeficienteGastos: 0,
    propietarioId: "p1",
    grupoId: null,
    tipo: "local",
    direccion: "",
  };
}

function contrato(datos: Partial<Contrato>): Contrato {
  return {
    id: "c1",
    localId: "l1",
    locatarioId: "t1",
    fechaInicio: "2025-01-01",
    fechaFin: "2028-12-31",
    alquilerBase: 100000,
    actualizacionPeriodicidadMeses: 0,
    actualizacionPorcentaje: 0,
    actualizacionMesAncla: 1,
    tieneComponenteVariable: false,
    porcentajeFacturacion: 0,
    diaVencimiento: 10,
    fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
    ...datos,
  };
}

function entrada(datos: Partial<EntradaAlertas>): EntradaAlertas {
  return {
    hoy: HOY,
    locales: [local("l1", "L-01"), local("l2", "L-02")],
    contratos: [],
    deudas: [],
    facturacionDeclarada: new Set(),
    indices: sinIndices(),
    serviciosAdeudados: [],
    ...datos,
  };
}

describe("detectarAlertas · deuda", () => {
  it("avisa de una liquidacion vencida con saldo", () => {
    const alertas = detectarAlertas(
      entrada({
        deudas: [
          {
            liquidacionId: "q1",
            localId: "l1",
            periodo: "2026-08",
            fechaVencimiento: "2026-08-10",
            saldo: 5000,
          },
        ],
      }),
    );
    expect(alertas).toEqual([
      {
        tipo: "deuda",
        clave: "deuda:q1",
        liquidacionId: "q1",
        codigoLocal: "L-01",
        periodo: "2026-08",
        fechaVencimiento: "2026-08-10",
        saldo: 5000,
        diasDeAtraso: 42,
      },
    ]);
  });

  it("no avisa si vence hoy", () => {
    const alertas = detectarAlertas(
      entrada({
        deudas: [
          {
            liquidacionId: "q1",
            localId: "l1",
            periodo: "2026-09",
            fechaVencimiento: HOY,
            saldo: 5000,
          },
        ],
      }),
    );
    expect(alertas).toEqual([]);
  });

  it("pone primero la deuda mas vieja", () => {
    const alertas = detectarAlertas(
      entrada({
        deudas: [
          {
            liquidacionId: "nueva",
            localId: "l1",
            periodo: "2026-08",
            fechaVencimiento: "2026-08-10",
            saldo: 1,
          },
          {
            liquidacionId: "vieja",
            localId: "l2",
            periodo: "2026-02",
            fechaVencimiento: "2026-02-05",
            saldo: 1,
          },
        ],
      }),
    );
    expect(alertas.map((a) => a.clave)).toEqual(["deuda:vieja", "deuda:nueva"]);
  });
});

describe("detectarAlertas · vence", () => {
  it("avisa si el contrato termina dentro de 60 dias", () => {
    const alertas = detectarAlertas(
      entrada({ contratos: [contrato({ fechaFin: "2026-10-31" })] }),
    );
    expect(alertas).toEqual([
      {
        tipo: "vence",
        clave: "vence:c1:2026-10-31",
        contratoId: "c1",
        codigoLocal: "L-01",
        fechaFin: "2026-10-31",
        diasRestantes: 40,
      },
    ]);
  });

  it("no avisa si termina despues de los 60 dias", () => {
    const alertas = detectarAlertas(
      entrada({ contratos: [contrato({ fechaFin: "2026-11-21" })] }),
    );
    expect(alertas).toEqual([]);
  });

  it("no avisa si el local ya tiene el contrato siguiente", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          contrato({ fechaFin: "2026-10-31" }),
          contrato({ id: "c2", fechaInicio: "2026-11-01", fechaFin: "2029-10-31" }),
        ],
      }),
    );
    expect(alertas).toEqual([]);
  });

  it("no avisa de un contrato finalizado ni de uno que ya termino", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          // Dado de baja el 10-09: pactado hasta octubre, pero ya no rige.
          contrato({ fechaFin: "2026-09-10", fechaFinPactada: "2026-10-31" }),
          contrato({ id: "c2", localId: "l2", fechaFin: "2026-09-20" }),
        ],
      }),
    );
    expect(alertas).toEqual([]);
  });
});

describe("detectarAlertas · ajuste", () => {
  it("avisa del ajuste de este mes con el monto nuevo", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          contrato({
            fechaInicio: "2025-09-01",
            fechaFin: "2028-08-31",
            alquilerBase: 300000,
            actualizacionPeriodicidadMeses: 12,
            actualizacionPorcentaje: 0.25,
            actualizacionMesAncla: 9,
          }),
        ],
      }),
    );
    expect(alertas).toEqual([
      {
        tipo: "ajuste",
        clave: "ajuste:c1:2026-09",
        contratoId: "c1",
        codigoLocal: "L-01",
        periodo: "2026-09",
        alquilerActual: 300000,
        alquilerNuevo: 375000,
        indice: null,
        falta: null,
      },
    ]);
  });

  it("avisa del ajuste del mes que viene", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          contrato({
            actualizacionPeriodicidadMeses: 6,
            actualizacionPorcentaje: 0.1,
            actualizacionMesAncla: 4,
          }),
        ],
      }),
    );
    expect(alertas.map((a) => a.clave)).toEqual(["ajuste:c1:2026-10"]);
  });

  it("no avisa de un ajuste mas lejano", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          contrato({
            actualizacionPeriodicidadMeses: 12,
            actualizacionPorcentaje: 0.1,
            actualizacionMesAncla: 1,
          }),
        ],
      }),
    );
    expect(alertas).toEqual([]);
  });

  it("no avisa del ajuste de un contrato que ya termino", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          contrato({
            fechaInicio: "2025-09-01",
            fechaFin: "2026-09-15",
            actualizacionPeriodicidadMeses: 12,
            actualizacionPorcentaje: 0.25,
            actualizacionMesAncla: 9,
          }),
        ],
      }),
    );
    expect(alertas).toEqual([]);
  });

  it("un ajuste por indice sin el indice cargado dice cual falta", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          contrato({
            fechaInicio: "2025-10-01",
            fechaFin: "2027-09-30",
            actualizacionTipo: "ipc",
            actualizacionPeriodicidadMeses: 12,
            actualizacionMesAncla: 10,
          }),
        ],
      }),
    );
    expect(alertas).toEqual([
      {
        tipo: "ajuste",
        clave: "ajuste:c1:2026-10",
        contratoId: "c1",
        codigoLocal: "L-01",
        periodo: "2026-10",
        alquilerActual: 100000,
        alquilerNuevo: null,
        indice: "ipc",
        falta: { tipo: "ipc", periodo: "2025-08" },
      },
    ]);
  });
});

describe("detectarAlertas · facturacion", () => {
  const variable = contrato({
    tieneComponenteVariable: true,
    porcentajeFacturacion: 0.05,
  });

  it("pide la facturacion del mes anterior", () => {
    const alertas = detectarAlertas(entrada({ contratos: [variable] }));
    expect(alertas).toEqual([
      {
        tipo: "facturacion",
        clave: "facturacion:c1:2026-08",
        codigoLocal: "L-01",
        periodo: "2026-08",
      },
    ]);
  });

  it("no la pide si ya la declaro", () => {
    const alertas = detectarAlertas(
      entrada({ contratos: [variable], facturacionDeclarada: new Set(["c1"]) }),
    );
    expect(alertas).toEqual([]);
  });

  it("no la pide si el contrato no estuvo vigente el mes anterior", () => {
    const alertas = detectarAlertas(
      entrada({ contratos: [{ ...variable, fechaInicio: "2026-09-01" }] }),
    );
    expect(alertas).toEqual([]);
  });
});

describe("detectarAlertas · orden", () => {
  it("ordena por gravedad: deuda, vence, ajuste, facturacion", () => {
    const alertas = detectarAlertas(
      entrada({
        contratos: [
          contrato({ fechaFin: "2026-10-31", tieneComponenteVariable: true }),
          contrato({
            id: "c2",
            localId: "l2",
            fechaInicio: "2025-09-01",
            fechaFin: "2028-08-31",
            actualizacionPeriodicidadMeses: 12,
            actualizacionPorcentaje: 0.25,
            actualizacionMesAncla: 9,
          }),
        ],
        deudas: [
          {
            liquidacionId: "q1",
            localId: "l2",
            periodo: "2026-08",
            fechaVencimiento: "2026-08-10",
            saldo: 1,
          },
        ],
      }),
    );
    expect(alertas.map((a) => a.tipo)).toEqual([
      "deuda",
      "vence",
      "ajuste",
      "facturacion",
    ]);
  });
});

describe("detectarAlertas · servicio", () => {
  it("un servicio adeudado da un aviso con su clave", () => {
    const alertas = detectarAlertas(
      entrada({
        serviciosAdeudados: [{ servicioId: "s1", localId: "l2", nombre: "Gas", periodo: "2026-08" }],
      }),
    );
    expect(alertas).toEqual([
      { tipo: "servicio", clave: "servicio:s1:2026-08", codigoLocal: "L-02", nombre: "Gas", periodo: "2026-08" },
    ]);
  });

  it("va despues de las deudas de alquiler", () => {
    const alertas = detectarAlertas(
      entrada({
        deudas: [
          { liquidacionId: "q1", localId: "l1", periodo: "2026-08", fechaVencimiento: "2026-08-10", saldo: 1000 },
        ],
        serviciosAdeudados: [{ servicioId: "s1", localId: "l1", nombre: "Gas", periodo: "2026-08" }],
      }),
    );
    expect(alertas.map((a) => a.tipo)).toEqual(["deuda", "servicio"]);
  });
});

describe("detectarAlertas · salida", () => {
  const terminado = contrato({ fechaInicio: "2024-09-01", fechaFin: "2026-08-31", depositoMonto: 300000 });

  it("avisa si termino, tiene deposito y no se liquido la salida", () => {
    expect(detectarAlertas(entrada({ contratos: [terminado] }))).toContainEqual({
      tipo: "salida",
      clave: "salida:c1",
      contratoId: "c1",
      codigoLocal: "L-01",
      fechaFin: "2026-08-31",
    });
  });

  it("no avisa sin deposito, con la salida hecha, ni si se renovo", () => {
    const sinDeposito = contrato({ fechaInicio: "2024-09-01", fechaFin: "2026-08-31" });
    const renovacion = contrato({ id: "c2", fechaInicio: "2026-09-01", fechaFin: "2028-08-31" });
    const tipos = (e: Parameters<typeof entrada>[0]) => detectarAlertas(entrada(e)).map((a) => a.tipo);
    expect(tipos({ contratos: [sinDeposito] })).not.toContain("salida");
    expect(tipos({ contratos: [terminado], contratosConSalida: new Set(["c1"]) })).not.toContain("salida");
    expect(tipos({ contratos: [terminado, renovacion] })).not.toContain("salida");
  });
});
