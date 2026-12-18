import { describe, it, expect } from "vitest";
import { estadoSegunPagos, planDeRecierre } from "./recierre";

const existente = (contratoId: string, conPagos: boolean) => ({
  id: `liq-${contratoId}`,
  contratoId,
  codigoLocal: contratoId.toUpperCase(),
  conPagos,
});

describe("planDeRecierre", () => {
  it("la primera vez crea todas", () => {
    const plan = planDeRecierre([], [{ contratoId: "c1" }, { contratoId: "c2" }]);
    expect(plan).toEqual({ actualizar: [], crear: ["c1", "c2"], borrar: [], bloqueadas: [] });
  });

  it("al volver a cerrar actualiza las que siguen, con o sin pagos", () => {
    const plan = planDeRecierre(
      [existente("c1", true), existente("c2", false)],
      [{ contratoId: "c1" }, { contratoId: "c2" }],
    );
    expect(plan.actualizar).toEqual([
      { id: "liq-c1", contratoId: "c1" },
      { id: "liq-c2", contratoId: "c2" },
    ]);
    expect(plan.crear).toEqual([]);
  });

  it("crea la de un contrato nuevo en el mes", () => {
    const plan = planDeRecierre([existente("c1", true)], [{ contratoId: "c1" }, { contratoId: "c3" }]);
    expect(plan.crear).toEqual(["c3"]);
  });

  it("borra la que ya no corresponde si no tiene pagos", () => {
    const plan = planDeRecierre([existente("c1", false)], []);
    expect(plan.borrar).toEqual(["liq-c1"]);
    expect(plan.bloqueadas).toEqual([]);
  });

  it("no borra nunca una con pagos: la bloquea con el codigo de la propiedad", () => {
    const plan = planDeRecierre([existente("c1", true)], []);
    expect(plan.borrar).toEqual([]);
    expect(plan.bloqueadas).toEqual(["C1"]);
  });
});

describe("estadoSegunPagos", () => {
  it("sin pagos esta emitida, con parte parcial, con todo pagada", () => {
    expect(estadoSegunPagos(1000, 0)).toBe("emitida");
    expect(estadoSegunPagos(1000, 400)).toBe("parcial");
    expect(estadoSegunPagos(1000, 1000)).toBe("pagada");
  });

  it("si el total bajo y ya habia pagado todo, queda pagada", () => {
    expect(estadoSegunPagos(800, 1000)).toBe("pagada");
  });
});
