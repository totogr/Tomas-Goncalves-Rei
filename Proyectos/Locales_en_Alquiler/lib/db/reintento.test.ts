import { describe, it, expect } from "vitest";
import { conReintento } from "./reintento";

/** Un fetch de mentira que contesta, en orden, las respuestas que se le pasan. */
function fetchQueContesta(...respuestas: Response[]) {
  const pedidos: string[] = [];
  const base = (async (entrada: RequestInfo | URL) => {
    pedidos.push(String(entrada));
    return respuestas.shift()!;
  }) as typeof fetch;
  return { base, pedidos };
}

const delFuturo = () =>
  Response.json({ code: "PGRST303", message: "JWT issued at future" }, { status: 401 });
const ok = () => Response.json([{ codigo: "L-01" }]);

describe("conReintento", () => {
  it("si PostgREST dice que el token es del futuro, espera y reintenta una vez", async () => {
    const { base, pedidos } = fetchQueContesta(delFuturo(), ok());
    const respuesta = await conReintento(base, 0)("http://base/rest/v1/local");
    expect(respuesta.status).toBe(200);
    expect(pedidos).toHaveLength(2);
  });

  it("reintenta una sola vez: si vuelve a fallar, devuelve el error", async () => {
    const { base, pedidos } = fetchQueContesta(delFuturo(), delFuturo(), ok());
    const respuesta = await conReintento(base, 0)("http://base/rest/v1/local");
    expect(respuesta.status).toBe(401);
    expect(pedidos).toHaveLength(2);
  });

  it("otro 401 (token vencido, sin sesion) no se reintenta", async () => {
    const { base, pedidos } = fetchQueContesta(
      Response.json({ code: "PGRST303", message: "JWT expired" }, { status: 401 }),
      ok(),
    );
    const respuesta = await conReintento(base, 0)("http://base/rest/v1/local");
    expect(respuesta.status).toBe(401);
    expect((await respuesta.json()).message).toBe("JWT expired");
    expect(pedidos).toHaveLength(1);
  });

  it("el reintento lleva una señal propia, para que Next no lo conteste de memoria", async () => {
    const opcionesVistas: (RequestInit | undefined)[] = [];
    const respuestas = [delFuturo(), ok()];
    const base = (async (_entrada: RequestInfo | URL, opciones?: RequestInit) => {
      opcionesVistas.push(opciones);
      return respuestas.shift()!;
    }) as typeof fetch;

    await conReintento(base, 0)("http://base/rest/v1/local", { method: "GET" });

    expect(opcionesVistas[0]?.signal).toBeUndefined();
    expect(opcionesVistas[1]?.signal).toBeInstanceOf(AbortSignal);
    expect(opcionesVistas[1]?.method).toBe("GET");
  });

  it("una respuesta buena pasa derecho", async () => {
    const { base, pedidos } = fetchQueContesta(ok());
    const respuesta = await conReintento(base, 0)("http://base/rest/v1/local");
    expect(await respuesta.json()).toEqual([{ codigo: "L-01" }]);
    expect(pedidos).toHaveLength(1);
  });
});
