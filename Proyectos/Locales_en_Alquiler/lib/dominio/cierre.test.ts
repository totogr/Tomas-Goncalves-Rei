import { describe, it, expect } from "vitest";
import { calcularCierre, type EntradaCierre } from "./cierre";
import { sinIndices } from "./indices";
import type { Contrato, GrupoGastos, Local, Parametros } from "./tipos";

const parametros: Parametros = {
  baseComision: "cobrado",
  comisionSoloAlquilerDesde: null,
};

const localOcupado: Local = {
  id: "l1", codigo: "L-01", descripcion: "", superficieM2: 30,
  coeficienteGastos: 0.6,
  propietarioId: "p1",
  grupoId: "g1",
  tipo: "local",
  direccion: "",
};

const localVacante: Local = {
  id: "l2", codigo: "L-02", descripcion: "", superficieM2: 20,
  coeficienteGastos: 0.4,
  propietarioId: "p1",
  grupoId: "g1",
  tipo: "local",
  direccion: "",
};

const galeria: GrupoGastos = {
  id: "g1",
  propietarioId: "p1",
  nombre: "Galería",
  criterioProrrateo: "coeficiente",
};

const contrato: Contrato = {
  id: "c1", localId: "l1", locatarioId: "t1",
  fechaInicio: "2026-01-01", fechaFin: "2027-12-31",
  alquilerBase: 100000, actualizacionPeriodicidadMeses: 0,
  actualizacionPorcentaje: 0, actualizacionMesAncla: 1,
  tieneComponenteVariable: false, porcentajeFacturacion: 0,
  diaVencimiento: 10, fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
};

function entradaBase(): EntradaCierre {
  return {
    periodo: "2026-03",
    locales: [localOcupado, localVacante],
    contratos: [contrato],
    grupos: [galeria],
    gastosPorGrupo: new Map([["g1", 100000]]),
    facturacionPorContrato: new Map(),
    deudaPorContrato: new Map(),
    indices: sinIndices(),
    parametros,
  };
}

describe("calcularCierre", () => {
  it("emite una liquidacion por contrato vigente", () => {
    const r = calcularCierre(entradaBase());
    expect(r.liquidaciones).toHaveLength(1);
    expect(r.liquidaciones[0].localId).toBe("l1");
  });

  it("no emite liquidacion para locales vacantes", () => {
    const r = calcularCierre(entradaBase());
    expect(r.liquidaciones.some((l) => l.localId === "l2")).toBe(false);
  });

  it("acumula los gastos que quedan a cargo del dueno", () => {
    const r = calcularCierre(entradaBase());
    // El local vacante tiene coeficiente 0.4 sobre 100000.
    expect(r.gastosVacantesPorGrupo.get("g1")).toBe(40000);
  });

  it("suma el total facturado del periodo", () => {
    const r = calcularCierre(entradaBase());
    // alquiler 100000 + gastos 60000
    expect(r.totalFacturado).toBe(160000);
  });

  it("excluye contratos que no estuvieron vigentes en el periodo", () => {
    const entrada = entradaBase();
    entrada.contratos = [{ ...contrato, fechaFin: "2026-01-31" }];
    const r = calcularCierre(entrada);
    expect(r.liquidaciones).toHaveLength(0);
  });

  it("pasa la deuda del contrato al armado de la liquidacion", () => {
    const entrada = entradaBase();
    entrada.deudaPorContrato = new Map([
      ["c1", [{ periodo: "2026-02", fechaVencimiento: "2026-02-10", total: 50000, pagos: [] }]],
    ]);
    const r = calcularCierre(entrada);
    const mora = r.liquidaciones[0].renglones.find((x) => x.tipo === "mora");
    expect(mora?.monto).toBe(2500);
  });

  it("el perdon de la mora sobrevive al cierre", () => {
    const entrada = entradaBase();
    entrada.deudaPorContrato = new Map([
      [contrato.id, [{ periodo: "2026-02", fechaVencimiento: "2026-02-10", total: 100000, pagos: [] }]],
    ]);
    entrada.moraPerdonadaPorContrato = new Map([[contrato.id, "acuerdo"]]);
    const [l] = calcularCierre(entrada).liquidaciones;
    expect(l.renglones.some((r) => r.tipo === "mora_perdonada")).toBe(true);
  });

  it("el arreglo del inquilino sobrevive al cierre", () => {
    const entrada = entradaBase();
    entrada.arreglosPorContrato = new Map([[contrato.id, [{ descripcion: "Termotanque", monto: 50000 }]]]);
    const [l] = calcularCierre(entrada).liquidaciones;
    expect(l.renglones.some((r) => r.tipo === "arreglo" && r.monto === -50000)).toBe(true);
  });

  it("la deuda de otro contrato de la misma propiedad no genera mora", () => {
    const entrada = entradaBase();
    // El inquilino anterior de L-01 se fue debiendo: el de ahora no hereda su mora.
    entrada.deudaPorContrato = new Map([
      ["c-anterior", [{ periodo: "2025-12", fechaVencimiento: "2025-12-10", total: 50000, pagos: [] }]],
    ]);
    const r = calcularCierre(entrada);
    expect(r.liquidaciones[0].renglones.some((x) => x.tipo === "mora")).toBe(false);
  });

  it("una propiedad con dos contratos en el mes da dos liquidaciones", () => {
    const entrada = entradaBase();
    entrada.contratos = [
      { ...contrato, id: "c-sale", fechaFin: "2026-03-18" },
      { ...contrato, id: "c-entra", locatarioId: "t2", fechaInicio: "2026-03-19" },
    ];
    const r = calcularCierre(entrada);
    expect(r.liquidaciones.map((l) => l.contratoId).sort()).toEqual(["c-entra", "c-sale"]);
    expect(r.liquidaciones.every((l) => l.localId === "l1")).toBe(true);
  });
});

describe("calcularCierre / actualizaciones del periodo", () => {
  it("marca el contrato al que le tocaba ajustar justo en este periodo", () => {
    const entrada = entradaBase();
    // Ancla enero 2026, cada 3 meses: en abril le toca.
    entrada.periodo = "2026-04";
    entrada.contratos = [
      {
        ...contrato,
        actualizacionPeriodicidadMeses: 3,
        actualizacionPorcentaje: 0.1,
        actualizacionMesAncla: 1,
      },
    ];
    const r = calcularCierre(entrada);
    expect(r.liquidaciones[0].actualizoEstePeriodo).toBe(true);
  });

  it("no lo marca en un mes intermedio", () => {
    const entrada = entradaBase();
    entrada.periodo = "2026-03";
    entrada.contratos = [
      {
        ...contrato,
        actualizacionPeriodicidadMeses: 3,
        actualizacionPorcentaje: 0.1,
        actualizacionMesAncla: 1,
      },
    ];
    const r = calcularCierre(entrada);
    expect(r.liquidaciones[0].actualizoEstePeriodo).toBe(false);
  });
});

/*
  Estos campos existen para que la pantalla de cierre pueda explicar de donde
  sale cada numero, sin recalcular nada por su cuenta.
*/
describe("calcularCierre / por que da lo que da", () => {
  it("informa los dias vigentes de un contrato que cubre el mes entero", () => {
    const { liquidaciones } = calcularCierre(entradaBase());
    expect(liquidaciones[0].diasVigentes).toBe(31);
    expect(liquidaciones[0].diasDelPeriodo).toBe(31);
    expect(liquidaciones[0].esParcial).toBe(false);
  });

  it("marca como parcial el mes en que el contrato se da de baja", () => {
    const entrada = entradaBase();
    entrada.contratos = [{ ...contrato, fechaFin: "2026-03-18" }];
    const { liquidaciones } = calcularCierre(entrada);

    expect(liquidaciones[0].diasVigentes).toBe(18);
    expect(liquidaciones[0].esParcial).toBe(true);
  });

  it("marca como parcial el mes en que el contrato arranca", () => {
    const entrada = entradaBase();
    entrada.contratos = [{ ...contrato, fechaInicio: "2026-03-12" }];
    const { liquidaciones } = calcularCierre(entrada);

    expect(liquidaciones[0].diasVigentes).toBe(20);
    expect(liquidaciones[0].esParcial).toBe(true);
  });

  it("informa de cuanto a cuanto paso el alquiler en el mes que ajusta", () => {
    const entrada = entradaBase();
    entrada.periodo = "2026-07";
    entrada.contratos = [
      {
        ...contrato,
        actualizacionPeriodicidadMeses: 6,
        actualizacionPorcentaje: 0.1,
        actualizacionMesAncla: 1,
      },
    ];
    const { liquidaciones } = calcularCierre(entrada);

    expect(liquidaciones[0].actualizoEstePeriodo).toBe(true);
    expect(liquidaciones[0].alquilerAnterior).toBe(100000);
    expect(liquidaciones[0].alquilerDelPeriodo).toBe(110000);
  });

  it("no informa alquiler anterior si no ajusto este mes", () => {
    const { liquidaciones } = calcularCierre(entradaBase());
    expect(liquidaciones[0].alquilerAnterior).toBeNull();
    expect(liquidaciones[0].alquilerDelPeriodo).toBe(100000);
  });
});

describe("calcularCierre / grupos de gastos", () => {
  it("cada grupo reparte solo sus gastos entre sus propiedades", () => {
    // Dos deptos de la misma duena, uno en cada edificio.
    const d1: Local = { ...localOcupado, id: "d1", codigo: "D-01", grupoId: "rivadavia", coeficienteGastos: 1 };
    const d2: Local = { ...localOcupado, id: "d2", codigo: "D-02", grupoId: "corrientes", coeficienteGastos: 1 };
    const entrada = entradaBase();
    entrada.locales = [d1, d2];
    entrada.grupos = [
      { id: "rivadavia", propietarioId: "p1", nombre: "Edificio Rivadavia", criterioProrrateo: "partes_iguales" },
      { id: "corrientes", propietarioId: "p1", nombre: "Edificio Corrientes", criterioProrrateo: "partes_iguales" },
    ];
    entrada.gastosPorGrupo = new Map([["rivadavia", 110000], ["corrientes", 120000]]);
    entrada.contratos = [
      { ...contrato, id: "c1", localId: "d1" },
      { ...contrato, id: "c2", localId: "d2" },
    ];

    const r = calcularCierre(entrada);
    const gastosDe = (id: string) =>
      r.liquidaciones
        .find((l) => l.localId === id)
        ?.renglones.find((x) => x.tipo === "gastos_comunes")?.monto;

    expect(gastosDe("d1")).toBe(110000);
    expect(gastosDe("d2")).toBe(120000);
  });

  it("una propiedad sin grupo no lleva gastos aunque otras si", () => {
    const d3: Local = { ...localOcupado, id: "d3", codigo: "D-03", grupoId: null, coeficienteGastos: 0 };
    const entrada = entradaBase();
    entrada.locales = [localOcupado, localVacante, d3];
    entrada.contratos = [contrato, { ...contrato, id: "c3", localId: "d3" }];

    const r = calcularCierre(entrada);
    const liquidacion = r.liquidaciones.find((l) => l.localId === "d3");

    expect(liquidacion?.renglones.map((x) => x.tipo)).toEqual(["alquiler"]);
  });

  it("una propiedad vacia sin grupo no suma gastos de vacantes", () => {
    const d3: Local = { ...localVacante, id: "d3", codigo: "D-03", grupoId: null };
    const entrada = entradaBase();
    entrada.locales = [localOcupado, localVacante, d3];

    const r = calcularCierre(entrada);

    expect([...r.gastosVacantesPorGrupo.keys()]).toEqual(["g1"]);
    expect(r.gastosVacantesPorGrupo.get("g1")).toBe(40000);
  });
});

describe("calcularCierre / indices", () => {
  const ipc: Contrato = {
    ...contrato,
    fechaInicio: "2026-01-01",
    actualizacionTipo: "ipc",
    actualizacionPeriodicidadMeses: 3,
    actualizacionMesAncla: 1,
  };

  it("deja afuera el contrato al que le falta un indice y lo lista", () => {
    const entrada = entradaBase();
    entrada.periodo = "2026-04";
    entrada.contratos = [ipc];
    const r = calcularCierre(entrada);
    expect(r.liquidaciones).toHaveLength(0);
    expect(r.indicesFaltantes).toEqual([{ tipo: "ipc", periodo: "2025-11", codigos: ["L-01"] }]);
  });

  it("una propiedad sin indice no cuenta como vacia", () => {
    const entrada = entradaBase();
    entrada.periodo = "2026-04";
    entrada.contratos = [ipc];
    // Solo la vacante de verdad (L-02, coeficiente 0.4) paga gastos de vacia.
    expect(calcularCierre(entrada).gastosVacantesPorGrupo.get("g1")).toBe(40000);
  });

  it("con los indices cargados, liquida y dice como ajusto", () => {
    const entrada = entradaBase();
    entrada.periodo = "2026-04";
    entrada.contratos = [ipc];
    entrada.indices = {
      ipc: new Map([["2025-11", 2000], ["2026-02", 2100]]),
      icl: new Map(),
    };
    const r = calcularCierre(entrada);
    expect(r.indicesFaltantes).toEqual([]);
    expect(r.liquidaciones[0].alquilerDelPeriodo).toBe(105000);
    expect(r.liquidaciones[0].actualizacionTipo).toBe("ipc");
    expect(r.liquidaciones[0].indiceDelAjuste).toEqual({ tipo: "ipc", periodo: "2026-02" });
  });
});
