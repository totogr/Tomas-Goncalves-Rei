import { describe, it, expect } from "vitest";
import {
  mesesCompletos,
  sumarMesesFecha,
  fechaArgentina,
  partirPeriodo,
  diasDelPeriodo,
  mesesEntre,
  periodoDeFecha,
  periodoAnterior,
  sumarMeses,
  diaAnterior,
  diasEntre,
  sumarDias,
  fechaEnPeriodo,
  periodoLegible,
  fechaLegible,
  periodoAMostrar,
} from "./periodos";

describe("partirPeriodo", () => {
  it("separa anio y mes", () => {
    expect(partirPeriodo("2026-03")).toEqual({ anio: 2026, mes: 3 });
  });
});

describe("diasDelPeriodo", () => {
  it("marzo tiene 31", () => {
    expect(diasDelPeriodo("2026-03")).toBe(31);
  });
  it("abril tiene 30", () => {
    expect(diasDelPeriodo("2026-04")).toBe(30);
  });
  it("febrero de un anio no bisiesto tiene 28", () => {
    expect(diasDelPeriodo("2026-02")).toBe(28);
  });
  it("febrero de un anio bisiesto tiene 29", () => {
    expect(diasDelPeriodo("2028-02")).toBe(29);
  });
});

describe("mesesEntre", () => {
  it("da 0 para el mismo periodo", () => {
    expect(mesesEntre("2026-03", "2026-03")).toBe(0);
  });
  it("cuenta meses dentro del mismo anio", () => {
    expect(mesesEntre("2026-01", "2026-07")).toBe(6);
  });
  it("cruza el cambio de anio", () => {
    expect(mesesEntre("2025-11", "2026-02")).toBe(3);
  });
  it("da negativo si el hasta es anterior", () => {
    expect(mesesEntre("2026-05", "2026-02")).toBe(-3);
  });
});

describe("periodoDeFecha", () => {
  it("extrae el periodo de una fecha", () => {
    expect(periodoDeFecha("2026-03-12")).toBe("2026-03");
  });
});

describe("periodoAnterior", () => {
  it("resta un mes", () => {
    expect(periodoAnterior("2026-03")).toBe("2026-02");
  });
  it("cruza el cambio de anio", () => {
    expect(periodoAnterior("2026-01")).toBe("2025-12");
  });
});

describe("fechaEnPeriodo", () => {
  it("arma la fecha con el dia pedido", () => {
    expect(fechaEnPeriodo("2026-03", 10)).toBe("2026-03-10");
  });
  it("rellena con cero los dias de un digito", () => {
    expect(fechaEnPeriodo("2026-03", 5)).toBe("2026-03-05");
  });
  it("recorta al ultimo dia si el dia no existe en ese mes", () => {
    expect(fechaEnPeriodo("2026-02", 31)).toBe("2026-02-28");
  });
});

describe("periodoLegible", () => {
  it("da vuelta el periodo a MM-AAAA", () => {
    expect(periodoLegible("2026-03")).toBe("03-2026");
  });
  it("conserva el cero adelante", () => {
    expect(periodoLegible("2026-11")).toBe("11-2026");
  });
});

describe("fechaLegible", () => {
  it("da vuelta la fecha a DD-MM-AAAA", () => {
    expect(fechaLegible("2026-03-12")).toBe("12-03-2026");
  });
  it("tolera una fecha con hora, como la devuelve Postgres a veces", () => {
    expect(fechaLegible("2026-04-18T00:00:00")).toBe("18-04-2026");
  });
});

describe("sumarMeses", () => {
  it("suma dentro del mismo anio", () => {
    expect(sumarMeses("2026-03", 3)).toBe("2026-06");
  });

  it("cruza el fin de anio", () => {
    expect(sumarMeses("2026-11", 3)).toBe("2027-02");
  });

  it("cae justo en diciembre", () => {
    expect(sumarMeses("2026-06", 6)).toBe("2026-12");
  });

  it("resta con un numero negativo", () => {
    expect(sumarMeses("2026-02", -3)).toBe("2025-11");
  });

  it("devuelve el mismo periodo al sumar cero", () => {
    expect(sumarMeses("2026-03", 0)).toBe("2026-03");
  });
});

describe("diaAnterior", () => {
  it("resta un dia dentro del mismo mes", () => {
    expect(diaAnterior("2026-04-18")).toBe("2026-04-17");
  });

  it("cruza el cambio de mes", () => {
    expect(diaAnterior("2026-04-01")).toBe("2026-03-31");
  });

  it("cruza el cambio de anio", () => {
    expect(diaAnterior("2026-01-01")).toBe("2025-12-31");
  });

  it("cuenta el 29 de febrero en un anio bisiesto", () => {
    expect(diaAnterior("2028-03-01")).toBe("2028-02-29");
  });

  it("tolera una fecha con hora, como la devuelve Postgres", () => {
    expect(diaAnterior("2026-04-18T00:00:00")).toBe("2026-04-17");
  });
});

describe("diasEntre", () => {
  it("cuenta dias de calendario", () => {
    expect(diasEntre("2026-08-10", "2026-08-17")).toBe(7);
  });
  it("cruza de un mes al otro", () => {
    expect(diasEntre("2026-02-25", "2026-03-05")).toBe(8);
  });
  it("da negativo si hasta es anterior", () => {
    expect(diasEntre("2026-03-05", "2026-03-01")).toBe(-4);
  });
  it("ignora la hora", () => {
    expect(diasEntre("2026-03-05T23:00:00", "2026-03-06")).toBe(1);
  });
});

describe("sumarDias", () => {
  it("suma dias cruzando meses", () => {
    expect(sumarDias("2026-09-21", 60)).toBe("2026-11-20");
  });
  it("cruza de anio", () => {
    expect(sumarDias("2026-12-30", 3)).toBe("2027-01-02");
  });
});

describe("fechaArgentina", () => {
  /*
    El caso que motiva la funcion: a las 22:30 del 28/09 en Buenos Aires ya es
    29/09 en UTC, y toISOString() devolvia el dia siguiente.
  */
  it("a las 22:30 argentinas sigue siendo el mismo dia", () => {
    expect(fechaArgentina(new Date("2026-09-29T01:30:00Z"))).toBe("2026-09-28");
  });

  it("a medianoche argentina ya es el dia siguiente", () => {
    expect(fechaArgentina(new Date("2026-09-29T03:00:00Z"))).toBe("2026-09-29");
  });

  it("el ultimo dia del mes a la noche no salta de mes", () => {
    expect(fechaArgentina(new Date("2026-10-01T00:30:00Z"))).toBe("2026-09-30");
  });
});

describe("sumarMesesFecha", () => {
  it("corre la fecha n meses", () => {
    expect(sumarMesesFecha("2026-11-16", 24)).toBe("2028-11-16");
  });

  it("si el dia no existe, cae en el ultimo del mes", () => {
    expect(sumarMesesFecha("2026-01-31", 1)).toBe("2026-02-28");
    expect(sumarMesesFecha("2027-01-31", 13)).toBe("2028-02-29");
  });
});

describe("mesesCompletos", () => {
  it("cuenta los meses enteros entre dos fechas", () => {
    expect(mesesCompletos("2024-11-01", "2026-11-01")).toBe(24);
    expect(mesesCompletos("2024-11-16", "2026-11-16")).toBe(24);
  });

  it("un mes que no se completo no cuenta", () => {
    expect(mesesCompletos("2024-11-16", "2026-11-15")).toBe(23);
  });
});

describe("periodoAMostrar", () => {
  it("el mes de la URL manda", () => {
    expect(periodoAMostrar("2026-07", "2026-08", "2026-10")).toBe("2026-07");
  });

  it("sin mes en la URL, el ultimo elegido", () => {
    expect(periodoAMostrar(undefined, "2026-08", "2026-10")).toBe("2026-08");
  });

  it("sin ninguno de los dos, el mes actual", () => {
    expect(periodoAMostrar(undefined, undefined, "2026-10")).toBe("2026-10");
  });

  it("un valor que no es un mes se descarta", () => {
    expect(periodoAMostrar("hola", "2026-13", "2026-10")).toBe("2026-10");
    expect(periodoAMostrar("0002-09", undefined, "2026-10")).toBe("2026-10");
    expect(periodoAMostrar("", "2026-08", "2026-10")).toBe("2026-08");
  });
});
