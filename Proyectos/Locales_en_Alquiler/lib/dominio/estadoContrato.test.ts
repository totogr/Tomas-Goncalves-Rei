import { describe, it, expect } from "vitest";
import {
  bajaProgramada,
  estadoContrato,
  etiquetaTerminado,
  libreEl,
  puedeRenovarse,
  renovadoHasta,
  yaTermino,
  contratoDelDia,
  contratoSiguiente,
} from "./estadoContrato";
import type { Contrato } from "./tipos";

function contrato(datos: Partial<Contrato>): Contrato {
  return {
    id: "c1",
    localId: "l2",
    locatarioId: "t1",
    fechaInicio: "2025-02-01",
    fechaFin: "2026-04-18",
    alquilerBase: 240000,
    actualizacionPeriodicidadMeses: 0,
    actualizacionPorcentaje: 0,
    actualizacionMesAncla: 1,
    tieneComponenteVariable: false,
    porcentajeFacturacion: 0,
    diaVencimiento: 5,
    fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
    ...datos,
  };
}

describe("estadoContrato", () => {
  it("antes del inicio esta por empezar", () => {
    expect(estadoContrato(contrato({}), "2025-01-31")).toBe("por_empezar");
  });

  it("el dia de inicio ya esta vigente", () => {
    expect(estadoContrato(contrato({}), "2025-02-01")).toBe("vigente");
  });

  it("el dia de fin todavia esta vigente", () => {
    expect(estadoContrato(contrato({}), "2026-04-18")).toBe("vigente");
  });

  it("despues del fin pactado esta finalizado", () => {
    expect(estadoContrato(contrato({}), "2026-04-19")).toBe("finalizado");
  });

  it("despues de una baja anticipada esta dado de baja", () => {
    const c = contrato({ fechaFinPactada: "2027-01-31" });
    expect(estadoContrato(c, "2026-09-29")).toBe("dado_de_baja");
  });

  it("con una baja cargada a futuro sigue vigente", () => {
    const c = contrato({ fechaFin: "2026-10-20", fechaFinPactada: "2027-01-31" });
    expect(estadoContrato(c, "2026-09-29")).toBe("vigente");
  });

  it("ignora la hora si hoy viene con hora", () => {
    expect(estadoContrato(contrato({}), "2026-04-18T23:00:00")).toBe("vigente");
  });
});

describe("yaTermino", () => {
  it("es verdadero para finalizado y dado de baja", () => {
    expect(yaTermino(contrato({}), "2026-04-19")).toBe(true);
    expect(yaTermino(contrato({ fechaFinPactada: "2027-01-31" }), "2026-04-19")).toBe(true);
  });

  it("es falso para vigente y por empezar", () => {
    expect(yaTermino(contrato({}), "2026-04-18")).toBe(false);
    expect(yaTermino(contrato({}), "2025-01-01")).toBe(false);
  });
});

describe("bajaProgramada", () => {
  it("devuelve el dia de salida de una baja futura", () => {
    const c = contrato({ fechaFin: "2026-10-20", fechaFinPactada: "2027-01-31" });
    expect(bajaProgramada(c, "2026-09-29")).toBe("2026-10-20");
  });

  it("es null si no hubo baja", () => {
    expect(bajaProgramada(contrato({}), "2026-01-10")).toBeNull();
  });

  it("es null si la baja ya ocurrio", () => {
    const c = contrato({ fechaFinPactada: "2027-01-31" });
    expect(bajaProgramada(c, "2026-09-29")).toBeNull();
  });
});

describe("libreEl", () => {
  const l02 = contrato({});

  it("un local no esta libre el ultimo dia de su contrato", () => {
    expect(libreEl("l2", [l02], "2026-04-18")).toBe(false);
  });

  it("un local esta libre desde el dia siguiente al fin", () => {
    expect(libreEl("l2", [l02], "2026-04-19")).toBe(true);
  });

  it("con una baja al 20-04 queda libre desde el 21-04", () => {
    const conBaja = contrato({ fechaFin: "2026-04-20", fechaFinPactada: "2027-01-31" });
    expect(libreEl("l2", [conBaja], "2026-04-20")).toBe(false);
    expect(libreEl("l2", [conBaja], "2026-04-21")).toBe(true);
  });

  it("un local sin contratos siempre esta libre", () => {
    expect(libreEl("l5", [l02], "2026-01-01")).toBe(true);
  });

  it("los contratos de otro local no cuentan", () => {
    expect(libreEl("l1", [l02], "2026-01-01")).toBe(true);
  });

  it("antes de que empiece un contrato el local esta libre", () => {
    expect(libreEl("l2", [l02], "2025-01-31")).toBe(true);
  });
});

describe("etiquetaTerminado", () => {
  it("dice cuando se dio de baja y hasta cuando estaba pactado", () => {
    const c = contrato({ fechaFinPactada: "2027-01-31" });
    expect(etiquetaTerminado(c, "2026-09-29")).toBe(
      "dado de baja el 18-04-2026 · pactado hasta 31-01-2027",
    );
  });

  it("dice cuando finalizo si se cumplio el plazo", () => {
    expect(etiquetaTerminado(contrato({}), "2026-09-29")).toBe("finalizado el 18-04-2026");
  });

  it("es null si el contrato no termino", () => {
    expect(etiquetaTerminado(contrato({}), "2026-01-10")).toBeNull();
  });
});

describe("puedeRenovarse", () => {
  const HOY = "2026-09-30";

  it("un contrato vigente sin sucesor se puede renovar", () => {
    const c = contrato({ fechaFin: "2026-10-31" });
    expect(puedeRenovarse(c, [c], HOY)).toBe(true);
  });

  it("uno terminado no", () => {
    const c = contrato({ fechaFin: "2026-09-20" });
    expect(puedeRenovarse(c, [c], HOY)).toBe(false);
  });

  it("uno con una baja cargada no", () => {
    const c = contrato({ fechaFin: "2026-10-20", fechaFinPactada: "2027-01-31" });
    expect(puedeRenovarse(c, [c], HOY)).toBe(false);
  });

  it("uno que ya tiene un contrato posterior en la propiedad no", () => {
    const c = contrato({ fechaFin: "2026-10-31" });
    const siguiente = contrato({ id: "c2", fechaInicio: "2026-11-01", fechaFin: "2028-10-31" });
    expect(puedeRenovarse(c, [c, siguiente], HOY)).toBe(false);
  });
});

describe("renovadoHasta", () => {
  it("el fin del contrato del mismo inquilino que empieza al dia siguiente", () => {
    const c = contrato({ fechaFin: "2026-10-31" });
    const siguiente = contrato({ id: "c2", fechaInicio: "2026-11-01", fechaFin: "2028-10-31" });
    expect(renovadoHasta(c, [c, siguiente])).toBe("2028-10-31");
  });

  it("null si el siguiente es de otro inquilino", () => {
    const c = contrato({ fechaFin: "2026-10-31" });
    const otro = contrato({ id: "c2", locatarioId: "t2", fechaInicio: "2026-11-01" });
    expect(renovadoHasta(c, [c, otro])).toBeNull();
  });
});

describe("contratoDelDia", () => {
  const actual = contrato({});
  const otro = contrato({ id: "c9", localId: "l9" });

  it("el que rige ese dia en esa propiedad", () => {
    expect(contratoDelDia("l2", [otro, actual], "2026-03-01")).toBe(actual);
  });

  it("el dia del fin todavia rige", () => {
    expect(contratoDelDia("l2", [actual], "2026-04-18")).toBe(actual);
  });

  it("vacia: ninguno", () => {
    expect(contratoDelDia("l2", [actual], "2026-04-19")).toBeNull();
  });
});

describe("contratoSiguiente", () => {
  const actual = contrato({});
  const renovacion = contrato({ id: "c2", fechaInicio: "2026-04-19", fechaFin: "2028-04-18" });
  const despues = contrato({ id: "c3", fechaInicio: "2028-04-19", fechaFin: "2030-04-18" });

  it("el primero que empieza despues de ese dia", () => {
    expect(contratoSiguiente("l2", [despues, actual, renovacion], "2026-03-01")).toBe(renovacion);
  });

  it("sin renovacion cargada: ninguno", () => {
    expect(contratoSiguiente("l2", [actual], "2026-03-01")).toBeNull();
  });
});
