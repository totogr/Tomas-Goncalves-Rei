import { describe, expect, it } from "vitest";
import {
  CLAVE_MENSAJE,
  deudaAnterior,
  enlaceMail,
  enlaceWhatsApp,
  esClaveMensaje,
  mailValido,
  mensajeAumento,
  mensajeDeuda,
  mensajeLiquidacion,
  mensajeRecibo,
  mensajeRendicion,
  mensajeVencimiento,
  telefonoParaWhatsApp,
  type LiquidacionParaMensaje,
} from "./mensajes";
import { pesos } from "./formato";

const ID = "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e";

const octubre: LiquidacionParaMensaje = {
  codigoLocal: "L-01",
  periodo: "2026-10",
  fechaVencimiento: "2026-10-10",
  renglones: [
    { descripcion: "Alquiler", monto: 500000 },
    { descripcion: "Gastos comunes", monto: 32000 },
  ],
  total: 532000,
  cobrado: 0,
  saldo: 532000,
};

describe("mensajeLiquidacion", () => {
  it("arma el detalle, el total y el vencimiento", () => {
    const m = mensajeLiquidacion({ inquilino: "Café Sur", liquidacion: octubre, deudaAnterior: 0, firma: "" });
    expect(m.asunto).toBe("Liquidación de octubre 2026 · L-01");
    expect(m.texto).toBe(
      [
        "Hola Café Sur:",
        "Te pasamos la liquidación de octubre 2026 de L-01.",
        `· Alquiler: ${pesos(500000)}`,
        `· Gastos comunes: ${pesos(32000)}`,
        `Total: ${pesos(532000)} · vence el 10-10-2026.`,
        "Te adjunto el PDF.",
      ].join("\n"),
    );
  });

  it("dice lo ya pagado y lo que debe de antes", () => {
    const m = mensajeLiquidacion({
      inquilino: "Café Sur",
      liquidacion: { ...octubre, cobrado: 200000, saldo: 332000 },
      deudaAnterior: 15000,
      firma: "",
    });
    expect(m.texto).toContain(`Ya recibimos ${pesos(200000)}; queda ${pesos(332000)}.`);
    expect(m.texto).toContain(`Además quedan ${pesos(15000)} de meses anteriores.`);
  });

  it("si ya está paga, lo dice", () => {
    const m = mensajeLiquidacion({
      inquilino: "Café Sur",
      liquidacion: { ...octubre, cobrado: 532000, saldo: 0 },
      deudaAnterior: 0,
      firma: "",
    });
    expect(m.texto).toContain("Ya está paga, gracias.");
  });

  it("con firma, va al pie después de una línea en blanco", () => {
    const m = mensajeLiquidacion({
      inquilino: "Café Sur",
      liquidacion: octubre,
      deudaAnterior: 0,
      firma: "  Administración Pérez · 11 2345 6789 ",
    });
    expect(m.texto.endsWith("Te adjunto el PDF.\n\nAdministración Pérez · 11 2345 6789")).toBe(true);
  });
});

describe("deudaAnterior", () => {
  const contratos = [
    { id: "c1", locatarioId: "t1" },
    { id: "c2", locatarioId: "t1" },
    { id: "c3", locatarioId: "t2" },
  ];
  it("suma lo que debe el mismo inquilino de meses anteriores, de cualquier contrato", () => {
    const deudas = [
      { contratoId: "c1", periodo: "2026-08", saldo: 10000 },
      { contratoId: "c2", periodo: "2026-09", saldo: 5000.5 },
      { contratoId: "c1", periodo: "2026-10", saldo: 99999 }, // el mismo mes: no
      { contratoId: "c3", periodo: "2026-09", saldo: 7777 }, // otro inquilino: no
    ];
    expect(deudaAnterior({ locatarioId: "t1", periodo: "2026-10", deudas, contratos })).toBe(15000.5);
  });
});

describe("mensajeRecibo", () => {
  const recibo = {
    numero: 7,
    fecha: "2026-10-13",
    monto: 200000,
    medio: "transferencia",
    periodo: "2026-10",
    codigoLocal: "L-01",
    saldoDespues: 332000,
  };
  it("dice cuánto, cómo, de qué y el saldo", () => {
    const m = mensajeRecibo({ inquilino: "Café Sur", recibo, firma: "" });
    expect(m.asunto).toBe("Recibo N° 0007 · L-01");
    expect(m.texto).toBe(
      [
        "Hola Café Sur:",
        `Recibimos ${pesos(200000)} (transferencia) el 13-10-2026, a cuenta de la liquidación de octubre 2026 de L-01. Recibo N° 0007.`,
        `Queda un saldo de ${pesos(332000)}.`,
        "Te adjunto el recibo en PDF.",
      ].join("\n"),
    );
  });
  it("si no queda saldo, quedó paga", () => {
    const m = mensajeRecibo({ inquilino: "Café Sur", recibo: { ...recibo, saldoDespues: 0 }, firma: "" });
    expect(m.texto).toContain("La liquidación quedó paga.");
  });
});

describe("mensajeDeuda", () => {
  it("lista las deudas de la más vieja a la más nueva, con su total", () => {
    const m = mensajeDeuda({
      inquilino: "Café Sur",
      deudas: [
        { periodo: "2026-09", codigoLocal: "L-04", fechaVencimiento: "2026-09-10", saldo: 20000 },
        { periodo: "2026-08", codigoLocal: "L-04", fechaVencimiento: "2026-08-10", saldo: 5000 },
      ],
      firma: "",
    });
    expect(m.asunto).toBe("Pagos pendientes");
    expect(m.texto).toBe(
      [
        "Hola Café Sur:",
        "Te recordamos que tenés pendiente:",
        `· agosto 2026 · L-04: ${pesos(5000)} (venció el 10-08-2026)`,
        `· septiembre 2026 · L-04: ${pesos(20000)} (venció el 10-09-2026)`,
        `Total: ${pesos(25000)}.`,
        "Si ya pagaste, no tengas en cuenta este mensaje.",
      ].join("\n"),
    );
  });
});

describe("mensajeAumento", () => {
  const base = {
    inquilino: "Café Sur",
    codigoLocal: "L-01",
    periodo: "2026-11",
    alquilerActual: 300000,
    alquilerNuevo: 375000,
    firma: "",
  };
  it("por índice: dice cuál y de qué mes", () => {
    const m = mensajeAumento({ ...base, indice: { tipo: "ipc", periodo: "2026-09" } });
    expect(m.asunto).toBe("Aumento del alquiler de L-01 desde noviembre 2026");
    expect(m.texto).toBe(
      [
        "Hola Café Sur:",
        `Te avisamos que desde noviembre 2026 el alquiler de L-01 pasa de ${pesos(300000)} a ${pesos(375000)} (+25,0%).`,
        "Es el aumento por IPC que fija el contrato, calculado con el IPC de septiembre 2026, el último publicado.",
      ].join("\n"),
    );
  });
  it("por porcentaje fijo", () => {
    const m = mensajeAumento({ ...base, alquilerNuevo: 345000, indice: null });
    expect(m.texto).toContain("(+15,0%)");
    expect(m.texto).toContain("Es el aumento del 15,0% que fija el contrato.");
  });
});

describe("mensajeVencimiento", () => {
  it("dice cuándo termina y pide que avise", () => {
    const m = mensajeVencimiento({ inquilino: "Café Sur", codigoLocal: "L-01", fechaFin: "2026-12-31", firma: "" });
    expect(m.asunto).toBe("Tu contrato de L-01 termina el 31-12-2026");
    expect(m.texto).toBe(
      [
        "Hola Café Sur:",
        "Tu contrato de L-01 termina el 31-12-2026. Si querés renovarlo, avisanos y preparamos el nuevo.",
      ].join("\n"),
    );
  });
});

describe("mensajeRendicion", () => {
  const numeros = {
    totalCobrado: 1000000,
    cobradoMesesAnteriores: 0,
    totalGastos: 50000,
    comision: 30000,
    netoAlDuenio: 920000,
    deudores: [],
  };
  it("sin pagar ni deudores", () => {
    const m = mensajeRendicion({ propietario: "Marta Ríos", periodo: "2026-09", rendicion: numeros, pagada: null, firma: "" });
    expect(m.asunto).toBe("Rendición de septiembre 2026");
    expect(m.texto).toBe(
      [
        "Hola Marta Ríos:",
        "Te pasamos la rendición de septiembre 2026.",
        `· Cobrado en septiembre 2026: ${pesos(1000000)}`,
        `· Gastos: ${pesos(-50000)}`,
        `· Comisión: ${pesos(-30000)}`,
        `Te corresponden ${pesos(920000)}.`,
        "Te adjunto el detalle en PDF.",
      ].join("\n"),
    );
  });
  it("pagada, con cobros de meses ya rendidos y deudores", () => {
    const m = mensajeRendicion({
      propietario: "Marta Ríos",
      periodo: "2026-09",
      rendicion: {
        ...numeros,
        cobradoMesesAnteriores: 100000,
        netoAlDuenio: 1020000,
        deudores: [
          { codigoLocal: "D-04", saldo: 20000 },
          { codigoLocal: "D-05", saldo: 1500 },
        ],
      },
      pagada: { pagadaEl: "2026-10-05", medio: "efectivo" },
      firma: "",
    });
    expect(m.texto).toContain(`· Cobrado de meses ya rendidos: ${pesos(100000)}`);
    expect(m.texto).toContain("Te lo pagamos el 05-10-2026 (efectivo).");
    expect(m.texto).toContain(`Quedan sin pagar: D-04 ${pesos(20000)}, D-05 ${pesos(1500)}.`);
  });
  it("con arreglos y depósito retenido", () => {
    const m = mensajeRendicion({
      propietario: "Marta Ríos",
      periodo: "2026-09",
      rendicion: { ...numeros, arreglos: 20000, retenidoDeposito: 50000 },
      pagada: null,
      firma: "",
    });
    expect(m.texto).toContain(`· Arreglos: ${pesos(-20000)}`);
    expect(m.texto).toContain(`· Retenido del depósito: ${pesos(50000)}`);
  });
});

describe("telefonoParaWhatsApp", () => {
  it.each([
    ["011 2345-6789", "5491123456789"],
    ["+54 9 11 2345-6789", "5491123456789"],
    ["54 11 2345 6789", "5491123456789"],
    ["0054 9 351 234-5678", "5493512345678"],
    ["0351 15 234-5678", null],
    ["2345-6789", null],
    ["", null],
  ])("%s → %s", (cargado, esperado) => {
    expect(telefonoParaWhatsApp(cargado)).toBe(esperado);
  });
});

describe("mailValido", () => {
  it("devuelve el mail sin espacios a los lados, o null", () => {
    expect(mailValido(" cafe@sur.com.ar ")).toBe("cafe@sur.com.ar");
    expect(mailValido("cafe.sur.com")).toBeNull();
    expect(mailValido("cafe @sur.com")).toBeNull();
    expect(mailValido("")).toBeNull();
  });
});

describe("links", () => {
  const m = { asunto: "Liquidación de octubre", texto: "Hola Ñandú:\nTotal: $ 1" };
  it("wa.me con el texto codificado", () => {
    expect(enlaceWhatsApp("5491123456789", m.texto)).toBe(
      "https://wa.me/5491123456789?text=Hola%20%C3%91and%C3%BA%3A%0ATotal%3A%20%24%201",
    );
  });
  it("mailto con asunto y cuerpo, los saltos como CRLF", () => {
    expect(enlaceMail("cafe@sur.com.ar", m)).toBe(
      "mailto:cafe@sur.com.ar?subject=Liquidaci%C3%B3n%20de%20octubre" +
        "&body=Hola%20%C3%91and%C3%BA%3A%0D%0ATotal%3A%20%24%201",
    );
  });
});

describe("claves", () => {
  it("reconoce las que arma CLAVE_MENSAJE", () => {
    expect(esClaveMensaje(CLAVE_MENSAJE.liquidacion(ID))).toBe(true);
    expect(esClaveMensaje(CLAVE_MENSAJE.recibo(ID))).toBe(true);
    expect(esClaveMensaje(CLAVE_MENSAJE.deuda(ID))).toBe(true);
    expect(esClaveMensaje(CLAVE_MENSAJE.aumento(ID, "2026-11"))).toBe(true);
    expect(esClaveMensaje(CLAVE_MENSAJE.vencimiento(ID, "2026-12-31"))).toBe(true);
    expect(esClaveMensaje(CLAVE_MENSAJE.rendicion(ID, "2026-09"))).toBe(true);
  });
  it("rechaza cualquier otra cosa", () => {
    expect(esClaveMensaje("deuda:no-es-un-id")).toBe(false);
    expect(esClaveMensaje(`aumento:${ID}:2026-13`)).toBe(false);
    expect(esClaveMensaje(`otra:${ID}`)).toBe(false);
    expect(esClaveMensaje("")).toBe(false);
  });
});
