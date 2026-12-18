import { describe, it, expect } from "vitest";
import {
  estadoServicio,
  leToca,
  liquidacionDeServicios,
  servicioActivo,
  serviciosAdeudados,
  serviciosDelMes,
  validarServicio,
} from "./servicios";
import type { Contrato, PagoServicio, Servicio } from "./tipos";

function servicio(datos: Partial<Servicio>): Servicio {
  return { id: "s1", localId: "l1", nombre: "Gas", meses: "todos", desde: "2026-06", hasta: null, ...datos };
}

describe("leToca", () => {
  it("un mensual le toca todos los meses desde que se carga", () => {
    const s = servicio({});
    expect(leToca(s, "2026-05")).toBe(false);
    expect(leToca(s, "2026-06")).toBe(true);
    expect(leToca(s, "2026-07")).toBe(true);
  });

  it("un bimestral solo en los meses de su paridad", () => {
    const pares = servicio({ meses: "pares" });
    expect(leToca(pares, "2026-08")).toBe(true);
    expect(leToca(pares, "2026-09")).toBe(false);
    const impares = servicio({ meses: "impares" });
    expect(leToca(impares, "2026-09")).toBe(true);
    expect(leToca(impares, "2026-08")).toBe(false);
  });

  it("deja de tocarle desde `hasta`", () => {
    const s = servicio({ hasta: "2026-09" });
    expect(leToca(s, "2026-08")).toBe(true);
    expect(leToca(s, "2026-09")).toBe(false);
  });
});

describe("servicioActivo", () => {
  it("activo si no tiene fin o el fin es posterior al mes", () => {
    expect(servicioActivo(servicio({}), "2026-09")).toBe(true);
    expect(servicioActivo(servicio({ hasta: "2026-10" }), "2026-09")).toBe(true);
    expect(servicioActivo(servicio({ hasta: "2026-09" }), "2026-09")).toBe(false);
  });
});

describe("estadoServicio", () => {
  const pago: PagoServicio = { servicioId: "s1", periodo: "2026-08", fecha: "2026-08-08" };

  it("con comprobante, pagado con su fecha", () => {
    expect(estadoServicio(pago, "2026-08-10", "2026-09-30")).toEqual({ tipo: "pago", fecha: "2026-08-08" });
  });

  it("sin comprobante, pendiente hasta el vencimiento inclusive", () => {
    expect(estadoServicio(undefined, "2026-08-10", "2026-08-10")).toEqual({ tipo: "pendiente" });
  });

  it("y debe desde el dia siguiente", () => {
    expect(estadoServicio(undefined, "2026-08-10", "2026-08-11")).toEqual({ tipo: "debe" });
  });
});

describe("serviciosDelMes", () => {
  it("los de la propiedad que le tocan, por nombre, con su estado", () => {
    const servicios = [
      servicio({ id: "gas" }),
      servicio({ id: "luz", nombre: "Luz", meses: "impares" }),
      servicio({ id: "abl", nombre: "ABL" }),
      servicio({ id: "otro", localId: "l2", nombre: "Agua" }),
    ];
    const pagos: PagoServicio[] = [{ servicioId: "abl", periodo: "2026-08", fecha: "2026-08-08" }];
    const r = serviciosDelMes(servicios, pagos, "l1", "2026-08", "2026-08-10", "2026-09-30");
    expect(r.map((x) => [x.servicio.nombre, x.estado.tipo])).toEqual([
      ["ABL", "pago"],
      ["Gas", "debe"],
    ]);
  });

  it("una propiedad sin servicios no muestra nada", () => {
    expect(serviciosDelMes([], [], "l1", "2026-08", "2026-08-10", "2026-09-30")).toEqual([]);
  });
});

describe("liquidacionDeServicios", () => {
  const base: Contrato = {
    id: "c1", localId: "l1", locatarioId: "t1",
    fechaInicio: "2025-01-01", fechaFin: "2027-12-31",
    alquilerBase: 100000, actualizacionPeriodicidadMeses: 0,
    actualizacionPorcentaje: 0, actualizacionMesAncla: 1,
    tieneComponenteVariable: false, porcentajeFacturacion: 0,
    diaVencimiento: 10, fechaFinPactada: null,
    actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
  };

  it("con una sola liquidacion, esa", () => {
    expect(liquidacionDeServicios([{ id: "q1", contratoId: "c1" }], [base], "2026-08")).toBe("q1");
  });

  it("con dos, la del contrato que estuvo mas dias", () => {
    const sale = { ...base, id: "sale", fechaFin: "2026-08-18" };
    const entra = { ...base, id: "entra", fechaInicio: "2026-08-19" };
    const liqs = [{ id: "q-sale", contratoId: "sale" }, { id: "q-entra", contratoId: "entra" }];
    expect(liquidacionDeServicios(liqs, [sale, entra], "2026-08")).toBe("q-sale");
  });

  it("a igualdad de dias, la del que empezo despues", () => {
    // Agosto tiene 31 dias: del 1 al 16 son 16, del 16 al 31 tambien 16.
    const sale = { ...base, id: "sale", fechaFin: "2026-08-16" };
    const entra = { ...base, id: "entra", fechaInicio: "2026-08-16" };
    const liqs = [{ id: "q-sale", contratoId: "sale" }, { id: "q-entra", contratoId: "entra" }];
    expect(liquidacionDeServicios(liqs, [sale, entra], "2026-08")).toBe("q-entra");
  });

  it("sin liquidaciones, null", () => {
    expect(liquidacionDeServicios([], [base], "2026-08")).toBeNull();
  });
});

describe("serviciosAdeudados", () => {
  const servicios = [servicio({ id: "gas" }), servicio({ id: "luz", nombre: "Luz", meses: "pares" })];
  const liquidaciones = [
    { localId: "l1", periodo: "2026-08", fechaVencimiento: "2026-08-10" },
    { localId: "l1", periodo: "2026-09", fechaVencimiento: "2026-09-10" },
  ];

  it("los que le tocaban y siguen sin marcar pasado el vencimiento", () => {
    const pagos: PagoServicio[] = [{ servicioId: "luz", periodo: "2026-08", fecha: "2026-08-08" }];
    expect(serviciosAdeudados(servicios, pagos, liquidaciones, "2026-09-05")).toEqual([
      { servicioId: "gas", localId: "l1", nombre: "Gas", periodo: "2026-08" },
    ]);
  });

  it("antes del vencimiento no se deben", () => {
    expect(serviciosAdeudados(servicios, [], liquidaciones, "2026-08-10")).toEqual([]);
  });

  it("con dos liquidaciones en el mes, vale el vencimiento mas temprano", () => {
    const dos = [
      { localId: "l1", periodo: "2026-08", fechaVencimiento: "2026-08-25" },
      { localId: "l1", periodo: "2026-08", fechaVencimiento: "2026-08-05" },
    ];
    const r = serviciosAdeudados([servicio({ id: "gas" })], [], dos, "2026-08-06");
    expect(r.map((x) => x.periodo)).toEqual(["2026-08"]);
  });
});

describe("validarServicio", () => {
  it("acepta un servicio nuevo", () => {
    expect(validarServicio({ nombre: "Luz", meses: "pares" }, ["Gas"])).toBeNull();
  });

  it("pide el nombre", () => {
    expect(validarServicio({ nombre: "  ", meses: "todos" }, [])).toMatch(/Poné qué servicio/);
  });

  it("no mas de 40 letras", () => {
    expect(validarServicio({ nombre: "x".repeat(41), meses: "todos" }, [])).toMatch(/40/);
  });

  it("frecuencia de la lista", () => {
    expect(validarServicio({ nombre: "Luz", meses: "anual" }, [])).toBe("Elegí cada cuánto viene.");
  });

  it("no repite uno activo, sin mirar mayusculas", () => {
    expect(validarServicio({ nombre: "luz", meses: "todos" }, ["Luz"])).toBe(
      "Ya se controla «luz» en esta propiedad.",
    );
  });
});
