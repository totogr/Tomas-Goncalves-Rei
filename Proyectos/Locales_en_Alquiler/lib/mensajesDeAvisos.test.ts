import { describe, expect, it } from "vitest";
import { enviosDeAvisos } from "./mensajesDeAvisos";
import type { Alerta } from "./dominio/alertas";
import type { Contrato, Local, Locatario } from "./dominio/tipos";
import { pesos } from "./formato";

const T1 = "11111111-1111-4111-8111-111111111111";
const C1 = "22222222-2222-4222-8222-222222222222";
const C2 = "33333333-3333-4333-8333-333333333333";

function contrato(id: string, localId: string, datos: Partial<Contrato> = {}): Contrato {
  return {
    id,
    localId,
    locatarioId: T1,
    fechaInicio: "2025-01-01",
    fechaFin: "2026-12-31",
    alquilerBase: 100000,
    actualizacionPeriodicidadMeses: 0,
    actualizacionPorcentaje: 0,
    actualizacionMesAncla: 1,
    tieneComponenteVariable: false,
    porcentajeFacturacion: 0,
    diaVencimiento: 10,
    fechaFinPactada: null,
    actualizacionTipo: "fijo",
    moraTipo: "mensual",
    moraTasa: 0.05,
    ...datos,
  };
}

function local(id: string, codigo: string): Local {
  return {
    id, codigo, descripcion: "", superficieM2: 0, coeficienteGastos: 0,
    propietarioId: "p1", grupoId: null, tipo: "local", direccion: "",
  };
}

const cafe: Locatario = { id: T1, razonSocial: "Café Sur", cuit: "", email: "cafe@sur.com.ar", telefono: "011 2345-6789" };

const base = {
  contratos: [contrato(C1, "l1"), contrato(C2, "l2")],
  locatarios: [cafe],
  locales: [local("l1", "L-01"), local("l2", "L-02")],
  deudas: [
    { liquidacionId: "q1", localId: "l1", contratoId: C1, periodo: "2026-08", fechaVencimiento: "2026-08-10", saldo: 5000 },
    { liquidacionId: "q2", localId: "l2", contratoId: C2, periodo: "2026-09", fechaVencimiento: "2026-09-10", saldo: 7000 },
    { liquidacionId: "q3", localId: "l1", contratoId: C1, periodo: "2026-10", fechaVencimiento: "2026-10-20", saldo: 9000 },
  ],
  hoy: "2026-10-13",
  firma: "",
};

describe("enviosDeAvisos", () => {
  it("el aviso de una deuda manda el recordatorio con todo lo vencido del inquilino", () => {
    const aviso: Alerta = {
      tipo: "deuda", clave: "deuda:q1", liquidacionId: "q1", codigoLocal: "L-01",
      periodo: "2026-08", fechaVencimiento: "2026-08-10", saldo: 5000, diasDeAtraso: 64,
    };
    const envio = enviosDeAvisos({ ...base, alertas: [aviso] }).get("deuda:q1");
    expect(envio?.clave).toBe(`deuda:${T1}`);
    expect(envio?.telefono).toBe("011 2345-6789");
    // Las dos vencidas (L-01 de agosto y L-02 de septiembre); la de octubre todavia no vencio.
    expect(envio?.mensaje.texto).toContain(`Total: ${pesos(12000)}.`);
    expect(envio?.mensaje.texto).not.toContain("octubre");
  });

  it("el aviso de ajuste con monto manda el aumento; sin monto, nada", () => {
    const conMonto: Alerta = {
      tipo: "ajuste", clave: `ajuste:${C1}:2026-11`, contratoId: C1, codigoLocal: "L-01",
      periodo: "2026-11", alquilerActual: 100000, alquilerNuevo: 115000, indice: null, falta: null,
    };
    const sinMonto: Alerta = {
      tipo: "ajuste", clave: `ajuste:${C2}:2026-11`, contratoId: C2, codigoLocal: "L-02",
      periodo: "2026-11", alquilerActual: 100000, alquilerNuevo: null, indice: "ipc",
      falta: { tipo: "ipc", periodo: "2026-09" },
    };
    const envios = enviosDeAvisos({ ...base, alertas: [conMonto, sinMonto] });
    expect(envios.get(conMonto.clave)?.clave).toBe(`aumento:${C1}:2026-11`);
    expect(envios.get(conMonto.clave)?.mensaje.texto).toContain("(+15,0%)");
    expect(envios.has(sinMonto.clave)).toBe(false);
  });

  it("el aviso de vencimiento manda el vencimiento", () => {
    const aviso: Alerta = {
      tipo: "vence", clave: `vence:${C1}:2026-12-31`, contratoId: C1,
      codigoLocal: "L-01", fechaFin: "2026-12-31", diasRestantes: 79,
    };
    const envio = enviosDeAvisos({ ...base, alertas: [aviso] }).get(aviso.clave);
    expect(envio?.clave).toBe(`vence:${C1}:2026-12-31`);
    expect(envio?.mensaje.asunto).toBe("Tu contrato de L-01 termina el 31-12-2026");
  });

  it("los avisos de servicio y de facturación no tienen mensaje", () => {
    const servicio: Alerta = { tipo: "servicio", clave: "servicio:s1:2026-09", codigoLocal: "L-01", nombre: "Gas", periodo: "2026-09" };
    expect(enviosDeAvisos({ ...base, alertas: [servicio] }).size).toBe(0);
  });
});
