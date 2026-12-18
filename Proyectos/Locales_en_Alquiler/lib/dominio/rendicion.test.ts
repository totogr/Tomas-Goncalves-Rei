import { describe, it, expect } from "vitest";
import {
  calcularRendiciones,
  montoComisionable,
  type EntradaRendiciones,
  sePuedeDeshacer,
  gastosCerrados,
  type RendicionPagada,
  type LiquidacionAnteriorARendir,
} from "./rendicion";
import type { Local, Parametros, Propietario, Rendicion } from "./tipos";

const parametros: Parametros = { baseComision: "cobrado", comisionSoloAlquilerDesde: null };

function propiedad(id: string, propietarioId: string, grupoId: string | null = null): Local {
  return {
    id,
    codigo: id.toUpperCase(),
    descripcion: "",
    superficieM2: 0,
    coeficienteGastos: 0,
    propietarioId,
    grupoId,
    tipo: "depto",
    direccion: "",
  };
}

const marta: Propietario = {
  id: "marta",
  nombre: "Marta Ríos",
  cuit: "",
  email: "",
  telefono: "",
  comisionPorcentaje: 0.05,
};
const jorge: Propietario = { ...marta, id: "jorge", nombre: "Jorge Pérez", comisionPorcentaje: 0.03 };

/*
  Marta: D-01 (en el grupo Rivadavia) y D-03 (sin grupo), las dos pagas.
  Jorge: D-04, sin grupo, que no pago nada.
*/
function entradaBase(): EntradaRendiciones {
  return {
    periodo: "2026-08",
    propietarios: [marta, jorge],
    locales: [
      propiedad("d-01", "marta", "rivadavia"),
      propiedad("d-03", "marta"),
      propiedad("d-04", "jorge"),
    ],
    grupos: [
      { id: "rivadavia", propietarioId: "marta", nombre: "Edificio Rivadavia 2450", criterioProrrateo: "partes_iguales" },
    ],
    liquidaciones: [
      { localId: "d-01", codigoLocal: "D-01", total: 500000, cobrado: 500000, saldo: 0, comisionable: 500000 },
      { localId: "d-03", codigoLocal: "D-03", total: 350000, cobrado: 350000, saldo: 0, comisionable: 350000 },
      { localId: "d-04", codigoLocal: "D-04", total: 400000, cobrado: 0, saldo: 400000, comisionable: 400000 },
    ],
    gastosPorGrupo: new Map([["rivadavia", 110000]]),
    gastosVacantesPorGrupo: new Map(),
    parametros,
  };
}

function de(rendiciones: Rendicion[], propietarioId: string): Rendicion {
  const r = rendiciones.find((x) => x.propietarioId === propietarioId);
  if (!r) throw new Error(`No hay rendicion de ${propietarioId}`);
  return r;
}

/** La misma entrada, pero con Jorge al dia. */
function todosPagaron(): EntradaRendiciones {
  const entrada = entradaBase();
  entrada.liquidaciones[2] = { ...entrada.liquidaciones[2], cobrado: 400000, saldo: 0 };
  return entrada;
}

describe("calcularRendiciones", () => {
  it("da una rendicion por propietario, ordenadas por nombre", () => {
    const rs = calcularRendiciones(entradaBase());
    expect(rs.map((r) => r.propietarioId)).toEqual(["jorge", "marta"]);
  });

  it("cada una suma solo lo cobrado de sus propiedades", () => {
    const rs = calcularRendiciones(entradaBase());
    expect(de(rs, "marta").totalCobrado).toBe(850000);
    expect(de(rs, "jorge").totalCobrado).toBe(0);
  });

  /* El criterio de la tarjeta del mural. */
  it("con comisiones de 5% y 3%, entre las dos suman todo lo cobrado", () => {
    const rs = calcularRendiciones(todosPagaron());
    expect(de(rs, "marta").comision).toBe(42500);
    expect(de(rs, "jorge").comision).toBe(12000);
    expect(rs.reduce((s, r) => s + r.totalCobrado, 0)).toBe(1250000);
  });

  it("calcula la comision sobre lo facturado si el parametro lo indica", () => {
    const entrada = entradaBase();
    entrada.parametros = { ...parametros, baseComision: "facturado" };
    expect(de(calcularRendiciones(entrada), "jorge").comision).toBe(12000);
  });

  it("resta los gastos de los grupos del propietario", () => {
    const marta = de(calcularRendiciones(entradaBase()), "marta");
    expect(marta.totalGastos).toBe(110000);
    // 850000 - 110000 - 42500
    expect(marta.netoAlDuenio).toBe(697500);
  });

  it("un propietario sin grupos no tiene gastos", () => {
    const jorge = de(calcularRendiciones(todosPagaron()), "jorge");
    expect(jorge.totalGastos).toBe(0);
    expect(jorge.netoAlDuenio).toBe(388000);
  });

  it("los gastos de vacantes son los de sus grupos", () => {
    const entrada = entradaBase();
    entrada.gastosVacantesPorGrupo = new Map([["rivadavia", 20000]]);
    const rs = calcularRendiciones(entrada);
    expect(de(rs, "marta").gastosLocalesVacantes).toBe(20000);
    expect(de(rs, "jorge").gastosLocalesVacantes).toBe(0);
  });

  it("los deudores son solo los suyos", () => {
    const rs = calcularRendiciones(entradaBase());
    expect(de(rs, "jorge").deudores).toEqual([{ codigoLocal: "D-04", saldo: 400000 }]);
    expect(de(rs, "marta").deudores).toEqual([]);
  });

  it("un propietario sin movimientos aparece en cero", () => {
    const entrada = entradaBase();
    entrada.propietarios = [...entrada.propietarios, { ...marta, id: "ana", nombre: "Ana Bello" }];
    const ana = de(calcularRendiciones(entrada), "ana");
    expect(ana.totalCobrado).toBe(0);
    expect(ana.comision).toBe(0);
    expect(ana.netoAlDuenio).toBe(0);
  });

  it("el neto puede dar negativo si los gastos superan lo cobrado", () => {
    const entrada = entradaBase();
    entrada.liquidaciones = entrada.liquidaciones.map((l) => ({ ...l, cobrado: 0 }));
    expect(de(calcularRendiciones(entrada), "marta").netoAlDuenio).toBe(-110000);
  });
});

describe("calcularRendiciones / redondeo", () => {
  it("redondea los totales que arrastran ruido de punto flotante", () => {
    // El valor que quedo guardado la primera vez: 18 cobros con centavos.
    const entrada = entradaBase();
    entrada.liquidaciones = [
      { localId: "d-03", codigoLocal: "D-03", total: 9766483.950000001, cobrado: 9766483.950000001, saldo: 0, comisionable: 9766483.950000001 },
    ];
    entrada.gastosPorGrupo = new Map([["rivadavia", 1695000.0000000002]]);
    const marta = de(calcularRendiciones(entrada), "marta");
    expect(marta.totalCobrado).toBe(9766483.95);
    expect(marta.totalGastos).toBe(1695000);
  });
});

describe("comision solo sobre el alquiler", () => {
  /*
    La tarjeta del To Do: D-02 pago en septiembre $500.000 de alquiler,
    $80.000 de expensas y $15.000 de mora. Con 5%, la comision es $25.000 y no
    $29.750.
  */
  const d02 = {
    localId: "d-02",
    codigoLocal: "D-02",
    total: 595000,
    cobrado: 595000,
    saldo: 0,
    comisionable: 500000,
  };

  function soloMarta(
    liquidacion: typeof d02,
    cambios: Partial<Parametros> = {},
    periodo = "2026-09",
  ): EntradaRendiciones {
    return {
      periodo,
      propietarios: [marta],
      locales: [propiedad("d-02", "marta")],
      grupos: [],
      liquidaciones: [liquidacion],
      gastosPorGrupo: new Map(),
      gastosVacantesPorGrupo: new Map(),
      parametros: { ...parametros, ...cambios },
    };
  }

  it("las expensas y la mora no comisionan", () => {
    expect(calcularRendiciones(soloMarta(d02))[0].comision).toBe(25000);
  });

  it("con un pago parcial, comisiona la parte proporcional del alquiler", () => {
    const mitad = { ...d02, cobrado: 297500, saldo: 297500 };
    expect(calcularRendiciones(soloMarta(mitad))[0].comision).toBe(12500);
  });

  it("sobre lo facturado, comisiona todo el alquiler aunque no haya pagado", () => {
    const nada = { ...d02, cobrado: 0, saldo: 595000 };
    expect(
      calcularRendiciones(soloMarta(nada, { baseComision: "facturado" }))[0].comision,
    ).toBe(25000);
  });

  it("antes de la v3 se sigue comisionando todo lo cobrado", () => {
    const r = calcularRendiciones(soloMarta(d02, { comisionSoloAlquilerDesde: "2026-10" }));
    expect(r[0].comision).toBe(29750);
  });

  it("desde el mes de la v3 rige la regla nueva", () => {
    const r = calcularRendiciones(soloMarta(d02, { comisionSoloAlquilerDesde: "2026-09" }));
    expect(r[0].comision).toBe(25000);
  });

  it("el neto descuenta solo esa comision", () => {
    expect(calcularRendiciones(soloMarta(d02))[0].netoAlDuenio).toBe(570000);
  });
});

describe("montoComisionable", () => {
  it("suma el alquiler y la parte variable, sin gastos ni mora", () => {
    expect(
      montoComisionable([
        { tipo: "alquiler", monto: 500000 },
        { tipo: "variable", monto: 20000 },
        { tipo: "gastos_comunes", monto: 80000 },
        { tipo: "mora", monto: 15000 },
      ]),
    ).toBe(520000);
  });
});

describe("cobros tardios", () => {
  /*
    Jorge: la rendicion de agosto ya se le pago. En septiembre, D-04 pago
    $100.000 de su deuda de agosto: va en la rendicion de septiembre.
  */
  const pagadaAgosto: RendicionPagada = {
    id: "r-ago",
    propietarioId: "jorge",
    periodo: "2026-08",
    pagadaEl: "2026-09-05",
    medio: "transferencia",
    totalCobrado: 0,
    cobradoMesesAnteriores: 0,
    totalGastos: 0,
    gastosLocalesVacantes: 0,
    comision: 0,
    netoAlDuenio: 0,
  };
  const deudaDeAgosto: LiquidacionAnteriorARendir = {
    localId: "d-04",
    codigoLocal: "D-04",
    periodo: "2026-08",
    total: 400000,
    cobrado: 100000,
    saldo: 300000,
    comisionable: 400000,
    pagos: [{ id: "tardio", monto: 100000, rendicionId: null }],
  };

  function septiembre(pagadas: RendicionPagada[]): EntradaRendiciones {
    return {
      ...entradaBase(),
      periodo: "2026-09",
      liquidaciones: [],
      gastosPorGrupo: new Map(),
      anteriores: [deudaDeAgosto],
      pagadas,
    };
  }

  it("un cobro de un mes ya rendido va en la rendicion siguiente", () => {
    const jorge = de(calcularRendiciones(septiembre([pagadaAgosto])), "jorge");
    expect(jorge.cobradoMesesAnteriores).toBe(100000);
    expect(jorge.tardios).toEqual([{ codigoLocal: "D-04", periodo: "2026-08", monto: 100000 }]);
    expect(jorge.pagoIds).toEqual(["tardio"]);
  });

  it("paga su comision, con la regla de su mes", () => {
    const jorge = de(calcularRendiciones(septiembre([pagadaAgosto])), "jorge");
    expect(jorge.comision).toBe(3000);
    expect(jorge.netoAlDuenio).toBe(97000);
  });

  it("si su mes no se rindio, se queda en su mes y no aparece aca", () => {
    const jorge = de(calcularRendiciones(septiembre([])), "jorge");
    expect(jorge.cobradoMesesAnteriores).toBe(0);
    expect(jorge.tardios).toEqual([]);
  });

  it("si septiembre tambien esta pagada, va en octubre y no en septiembre", () => {
    const pagadaSeptiembre = { ...pagadaAgosto, id: "r-sep", periodo: "2026-09" };
    const entrada = { ...septiembre([pagadaAgosto, pagadaSeptiembre]), periodo: "2026-10" };
    expect(de(calcularRendiciones(entrada), "jorge").cobradoMesesAnteriores).toBe(100000);
  });

  it("no es de otro dueño", () => {
    expect(de(calcularRendiciones(septiembre([pagadaAgosto])), "marta").tardios).toEqual([]);
  });

  it("con base facturado no comisiona de nuevo", () => {
    const entrada = septiembre([pagadaAgosto]);
    entrada.parametros = { ...parametros, baseComision: "facturado" };
    expect(de(calcularRendiciones(entrada), "jorge").comision).toBe(0);
  });
});

describe("detalle y pagos del mes", () => {
  it("lleva el detalle por propiedad", () => {
    const marta = de(calcularRendiciones(entradaBase()), "marta");
    expect(marta.detalle).toEqual([
      { codigoLocal: "D-01", total: 500000, cobrado: 500000, saldo: 0 },
      { codigoLocal: "D-03", total: 350000, cobrado: 350000, saldo: 0 },
    ]);
  });

  it("los pagos sin rendir del mes entran en la rendicion", () => {
    const entrada = entradaBase();
    entrada.liquidaciones[0] = {
      ...entrada.liquidaciones[0],
      pagos: [
        { id: "p1", monto: 300000, rendicionId: null },
        { id: "p2", monto: 200000, rendicionId: "otra" },
      ],
    };
    expect(de(calcularRendiciones(entrada), "marta").pagoIds).toEqual(["p1"]);
  });
});

describe("rendiciones pagadas", () => {
  const pagada = (periodo: string, propietarioId = "marta"): RendicionPagada => ({
    id: `r-${periodo}`,
    propietarioId,
    periodo,
    pagadaEl: "2026-10-05",
    medio: "efectivo",
    totalCobrado: 0,
    cobradoMesesAnteriores: 0,
    totalGastos: 0,
    gastosLocalesVacantes: 0,
    comision: 0,
    netoAlDuenio: 0,
  });

  it("solo se deshace la ultima de cada dueño", () => {
    const todas = [pagada("2026-08"), pagada("2026-09"), pagada("2026-10", "jorge")];
    expect(sePuedeDeshacer(todas[1], todas)).toBe(true);
    expect(sePuedeDeshacer(todas[0], todas)).toBe(false);
  });

  it("los gastos de un mes rendido quedan cerrados para ese dueño", () => {
    const todas = [pagada("2026-09")];
    expect(gastosCerrados("marta", "2026-09", todas)).toBe(true);
    expect(gastosCerrados("marta", "2026-10", todas)).toBe(false);
    expect(gastosCerrados("jorge", "2026-09", todas)).toBe(false);
  });
});

describe("comisionable con arreglos (S1)", () => {
  it("el arreglo descontado no baja la comision", () => {
    expect(
      montoComisionable([
        { tipo: "alquiler", monto: 100000 },
        { tipo: "arreglo", monto: -30000 },
      ]),
    ).toBe(100000);
  });
});

describe("arreglos de la administracion y deposito retenido", () => {
  it("los arreglos bajan el neto, no la comision", () => {
    const sin = de(calcularRendiciones(entradaBase()), "marta");
    const con = de(
      calcularRendiciones({
        ...entradaBase(),
        arreglos: [{ localId: "d-03", codigoLocal: "D-03", descripcion: "Plomero", monto: 20000 }],
      }),
      "marta",
    );
    expect(con.arreglos).toBe(20000);
    expect(con.detalleArreglos).toEqual([{ codigoLocal: "D-03", descripcion: "Plomero", monto: 20000 }]);
    expect(con.comision).toBe(sin.comision);
    expect(con.netoAlDuenio).toBe(sin.netoAlDuenio - 20000);
  });

  it("lo retenido del deposito suma al neto y no paga comision (S4)", () => {
    const sin = de(calcularRendiciones(entradaBase()), "jorge");
    const con = de(calcularRendiciones({ ...entradaBase(), retenidos: [{ localId: "d-04", monto: 50000 }] }), "jorge");
    expect(con.retenidoDeposito).toBe(50000);
    expect(con.comision).toBe(sin.comision);
    expect(con.netoAlDuenio).toBe(sin.netoAlDuenio + 50000);
  });

  it("cada dueño ve solo lo de sus propiedades", () => {
    const rs = calcularRendiciones({
      ...entradaBase(),
      arreglos: [{ localId: "d-03", codigoLocal: "D-03", descripcion: "Plomero", monto: 20000 }],
      retenidos: [{ localId: "d-01", monto: 1000 }],
    });
    expect(de(rs, "jorge").arreglos).toBe(0);
    expect(de(rs, "jorge").retenidoDeposito).toBe(0);
  });
});
