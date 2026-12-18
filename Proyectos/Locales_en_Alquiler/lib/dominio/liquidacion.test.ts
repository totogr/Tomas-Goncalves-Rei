import { describe, it, expect } from "vitest";
import { armarLiquidacion, type EntradaLiquidacion, renglonDePerdon } from "./liquidacion";
import type { Contrato, Local } from "./tipos";
import type { LiquidacionAnterior } from "./mora";
import { sinIndices } from "./indices";

const local: Local = {
  id: "l1",
  codigo: "L-01",
  descripcion: "Local 1",
  superficieM2: 30,
  coeficienteGastos: 0.1,
  propietarioId: "p1",
  grupoId: null,
  tipo: "local",
  direccion: "",
};

const contrato: Contrato = {
  id: "c1",
  localId: "l1",
  locatarioId: "t1",
  fechaInicio: "2026-01-01",
  fechaFin: "2027-12-31",
  alquilerBase: 100000,
  actualizacionPeriodicidadMeses: 0,
  actualizacionPorcentaje: 0,
  actualizacionMesAncla: 1,
  tieneComponenteVariable: false,
  porcentajeFacturacion: 0,
  diaVencimiento: 10,
  fechaFinPactada: null, actualizacionTipo: "fijo", moraTipo: "mensual", moraTasa: 0.05,
};

function entradaBase(): EntradaLiquidacion {
  return {
    periodo: "2026-03",
    local,
    contrato,
    gastos: { criterio: "coeficiente", locales: [local], total: 200000 },
    facturacionDeclarada: null,
    deudaAnterior: [],
    indices: sinIndices(),
  };
}

/** Una liquidacion de febrero que quedo entera sin pagar. */
function impaga(total: number): LiquidacionAnterior {
  return { periodo: "2026-02", fechaVencimiento: "2026-02-10", total, pagos: [] };
}

describe("armarLiquidacion", () => {
  it("emite un renglon de alquiler y otro de gastos comunes", () => {
    const { renglones } = armarLiquidacion(entradaBase());
    expect(renglones.map((r) => r.tipo)).toEqual(["alquiler", "gastos_comunes"]);
  });

  it("el alquiler es el vigente del contrato", () => {
    const { renglones } = armarLiquidacion(entradaBase());
    expect(renglones[0].monto).toBe(100000);
  });

  it("los gastos son la parte del local segun su coeficiente", () => {
    const { renglones } = armarLiquidacion(entradaBase());
    expect(renglones[1].monto).toBe(20000);
  });

  it("el total es la suma de los renglones", () => {
    const { total } = armarLiquidacion(entradaBase());
    expect(total).toBe(120000);
  });

  it("el vencimiento sale del dia pactado en el contrato", () => {
    const { fechaVencimiento } = armarLiquidacion(entradaBase());
    expect(fechaVencimiento).toBe("2026-03-10");
  });

  it("agrega el componente variable cuando el contrato lo tiene", () => {
    const entrada = entradaBase();
    entrada.contrato = {
      ...contrato,
      tieneComponenteVariable: true,
      porcentajeFacturacion: 0.05,
    };
    entrada.facturacionDeclarada = 1000000;

    const { renglones } = armarLiquidacion(entrada);
    const variable = renglones.find((r) => r.tipo === "variable");
    expect(variable?.monto).toBe(50000);
  });

  it("no agrega renglon variable si no se declaro facturacion", () => {
    const entrada = entradaBase();
    entrada.contrato = {
      ...contrato,
      tieneComponenteVariable: true,
      porcentajeFacturacion: 0.05,
    };
    entrada.facturacionDeclarada = null;

    const { renglones } = armarLiquidacion(entrada);
    expect(renglones.find((r) => r.tipo === "variable")).toBeUndefined();
  });

  it("agrega mora cuando hay saldo impago anterior", () => {
    const entrada = entradaBase();
    entrada.deudaAnterior = [impaga(60000)];

    const { renglones } = armarLiquidacion(entrada);
    const mora = renglones.find((r) => r.tipo === "mora");
    expect(mora?.monto).toBe(3000);
  });

  it("no agrega renglon de mora si no hay deuda", () => {
    const { renglones } = armarLiquidacion(entradaBase());
    expect(renglones.find((r) => r.tipo === "mora")).toBeUndefined();
  });

  it("prorratea alquiler y gastos cuando el contrato arranca a mitad de mes", () => {
    const entrada = entradaBase();
    entrada.contrato = { ...contrato, fechaInicio: "2026-03-12" };

    const { renglones } = armarLiquidacion(entrada);
    // 20 de 31 dias
    expect(renglones[0].monto).toBe(64516.13);
    expect(renglones[1].monto).toBe(12903.23);
  });

  it("la descripcion avisa cuando hubo prorrateo", () => {
    const entrada = entradaBase();
    entrada.contrato = { ...contrato, fechaInicio: "2026-03-12" };

    const { renglones } = armarLiquidacion(entrada);
    expect(renglones[0].descripcion).toContain("20 dias");
  });

  it("no prorratea la mora", () => {
    const entrada = entradaBase();
    entrada.contrato = { ...contrato, fechaInicio: "2026-03-12" };
    entrada.deudaAnterior = [impaga(60000)];

    const { renglones } = armarLiquidacion(entrada);
    const mora = renglones.find((r) => r.tipo === "mora");
    expect(mora?.monto).toBe(3000);
  });

  it("una propiedad sin grupo no lleva renglon de gastos comunes", () => {
    const entrada = entradaBase();
    entrada.gastos = null;
    const { renglones, total } = armarLiquidacion(entrada);
    expect(renglones.map((r) => r.tipo)).toEqual(["alquiler"]);
    expect(total).toBe(100000);
  });

  it("reparte con el criterio del grupo", () => {
    const entrada = entradaBase();
    const otra: Local = { ...local, id: "l2", codigo: "L-02" };
    entrada.gastos = { criterio: "partes_iguales", locales: [local, otra], total: 200000 };
    const gastos = armarLiquidacion(entrada).renglones.find((r) => r.tipo === "gastos_comunes");
    expect(gastos?.monto).toBe(100000);
  });
});

describe("armarLiquidacion / textos", () => {
  it("escribe el periodo como MM-AAAA", () => {
    const { renglones } = armarLiquidacion(entradaBase());
    expect(renglones[0].descripcion).toBe("Alquiler 03-2026");
  });

  it("escribe el monto de la mora con separadores de miles", () => {
    const entrada = entradaBase();
    entrada.deudaAnterior = [impaga(683050)];
    const { renglones } = armarLiquidacion(entrada);
    const mora = renglones.find((r) => r.tipo === "mora");
    expect(mora?.descripcion).toBe("Mora sobre saldo impago de 683.050,00");
  });
});

describe("mora perdonada", () => {
  it("descuenta toda la mora, con la nota", () => {
    const entrada = { ...entradaBase(), deudaAnterior: [impaga(100000)], moraPerdonada: "feriado" };
    const { renglones, total } = armarLiquidacion(entrada);
    const mora = renglones.filter((r) => r.tipo === "mora").reduce((s, r) => s + r.monto, 0);
    const perdon = renglones.find((r) => r.tipo === "mora_perdonada");
    expect(perdon).toEqual({ tipo: "mora_perdonada", descripcion: "Mora perdonada · feriado", monto: -mora });
    expect(total).toBe(armarLiquidacion({ ...entrada, moraPerdonada: null }).total - mora);
  });

  it("sin mora, perdonar no agrega nada", () => {
    expect(renglonDePerdon([{ tipo: "alquiler", descripcion: "Alquiler", monto: 100 }], "x")).toBeNull();
  });
});

describe("arreglos", () => {
  it("cada arreglo que pago el inquilino es un renglon negativo y baja el total", () => {
    const sin = armarLiquidacion(entradaBase());
    const con = armarLiquidacion({ ...entradaBase(), arreglos: [{ descripcion: "Termotanque", monto: 50000 }] });
    expect(con.renglones.at(-1)).toEqual({ tipo: "arreglo", descripcion: "Arreglo · Termotanque", monto: -50000 });
    expect(con.total).toBe(sin.total - 50000);
  });
});
