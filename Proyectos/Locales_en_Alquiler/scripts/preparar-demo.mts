/*
  Deja la base en el estado que se muestra en la demo: los seis meses
  anteriores al actual cerrados, cobrados y rendidos, con una mezcla de
  propiedades al dia, en mora y con pagos parciales. El mes actual queda
  abierto: es el que se cierra en vivo.

  Ademas de cobrar, deja hecho lo que un administrador hace en esos meses:
  - las rendiciones de cada dueño pagadas, menos la del mes pasado, que queda
    para marcarla en vivo;
  - un arreglo que pago el inquilino (se le descuenta del alquiler) y uno que
    pago la administracion (se le descuenta al dueño);
  - una mora perdonada, con su nota;
  - los mensajes ya mandados: liquidaciones y recibos por WhatsApp, la
    rendicion por mail y un recordatorio de deuda.

  Los meses son relativos a hoy, igual que las fechas del seed.sql: la demo
  nunca queda vieja.

  Usa el MISMO motor y la MISMA capa de datos que la app. No recalcula nada por
  su cuenta: si el dia de manana cambia una regla del dominio, estos datos
  cambian con ella. Por eso no esta escrito como INSERT en el seed.sql.

  Cada caso es una cuenta (ver seed.sql): entra con cada una y cierra lo suyo.
  La base solo le deja ver y cargar sus filas, igual que en la app.

  Se corre con `npm run db:demo` (o entero con `npm run db:reset`).
*/

import { createClient } from "@supabase/supabase-js";
import { clienteServidor, usarClienteFijo } from "@/lib/db/cliente";
import { conReintento } from "@/lib/db/reintento";
import { traerContratos, traerEntradaCierre, traerLiquidaciones, traerLocales } from "@/lib/db/consultas";
import {
  guardarArreglo,
  guardarLiquidaciones,
  guardarRendicionPagada,
  marcarPagosRendidos,
  perdonarMora,
  registrarPago,
} from "@/lib/db/comandos";
import { calcularCierre } from "@/lib/dominio/cierre";
import { mailDeUsuario } from "@/lib/dominio/cuentas";
import { renglonDePerdon } from "@/lib/dominio/liquidacion";
import { sumarDias, sumarMeses } from "@/lib/dominio/periodos";
import { CLAVE_MENSAJE } from "@/lib/mensajes";
import { mesActual } from "@/lib/reloj";
import type { Periodo, Renglon } from "@/lib/dominio/tipos";
import { datosDeRendiciones } from "@/app/rendicion/datos";

/** Como paga cada propiedad. Lo que no figura, paga todo y en fecha. */
type Conducta =
  | { tipo: "nada" }
  | { tipo: "parcial"; porcion: number }
  | { tipo: "dos_cuotas" }
  | { tipo: "tarde"; diasDeAtraso: number; medio?: string };

/*
  Por mes, contado desde el actual: -6 es seis meses antes. L-01 no aparece
  nunca porque es el que paga todo en fecha: el renglon contra el que se
  comparan los demas.
*/
const CONDUCTAS: [number, Record<string, Conducta>][] = [
  [
    -6,
    {
      // Paga en efectivo y unos dias tarde: el mes siguiente trae punitorio.
      "D-02": { tipo: "tarde", diasDeAtraso: 3, medio: "efectivo" },
    },
  ],
  [
    -5,
    {
      "L-03": { tipo: "dos_cuotas" },
      "D-04": { tipo: "tarde", diasDeAtraso: 4 },
    },
  ],
  [
    -4,
    {
      "L-02": { tipo: "tarde", diasDeAtraso: 8 },
      "L-04": { tipo: "tarde", diasDeAtraso: 5 },
    },
  ],
  [
    -3,
    {
      "L-02": { tipo: "nada" },
      "L-04": { tipo: "parcial", porcion: 0.6 },
    },
  ],
  [
    -2,
    {
      // Siempre paga a medias: la deuda le crece sola de un mes al otro, y la
      // mora se calcula sobre un saldo cada vez mas grande.
      "L-04": { tipo: "parcial", porcion: 0.5 },
      "L-03": { tipo: "dos_cuotas" },
      // Se pone al dia con el mes corriente, pero lo paga tarde y sigue
      // debiendo el anterior: dos cosas distintas que la pantalla separa.
      "L-02": { tipo: "tarde", diasDeAtraso: 12 },
    },
  ],
  [
    -1,
    {
      "L-04": { tipo: "parcial", porcion: 0.5 },
      // Un inquilino de la inmobiliaria que paga en efectivo y tarde.
      "D-02": { tipo: "tarde", diasDeAtraso: 6, medio: "efectivo" },
      // Y uno que no paga: es lo que Jorge Perez ve en su rendicion.
      "D-04": { tipo: "nada" },
    },
  ],
];

/*
  Arreglos, por cuenta. Se cargan ANTES de cerrar su mes, como en la app: el
  cierre los aplica solo.
*/
const ARREGLOS: Record<
  string,
  { codigo: string; mes: number; diaDeLaFecha: number; descripcion: string; monto: number; pagadoPor: "inquilino" | "administracion" }[]
> = {
  galeria: [
    // Lo paga la administracion: se le descuenta a la galeria en su rendicion.
    { codigo: "L-01", mes: -2, diaDeLaFecha: 8, descripcion: "Reparación de la cortina metálica", monto: 140000, pagadoPor: "administracion" },
  ],
  inmobiliaria: [
    // Lo pago la inquilina y lo trajo con factura: se le descuenta del alquiler.
    { codigo: "D-01", mes: -3, diaDeLaFecha: 6, descripcion: "Cambio del calefón", monto: 85000, pagadoPor: "inquilino" },
  ],
};

/** La mora que se perdona, por cuenta: el mes y la nota que queda en la liquidacion. */
const PERDONES: Record<string, { codigo: string; mes: number; nota: string }[]> = {
  galeria: [{ codigo: "L-02", mes: -2, nota: "Se atrasó por la obra de la vereda; lo acordamos" }],
  inmobiliaria: [],
};

/** El recordatorio de deuda que se le mando al inquilino el dia 20 del mes pasado. */
const RECORDATORIOS: Record<string, string[]> = {
  galeria: ["L-04"],
  inmobiliaria: ["D-04"],
};

/** Las rendiciones se pagan el dia 12 del mes siguiente; la del mes pasado queda sin pagar. */
const DIA_DE_RENDICION = 12;

function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

/** El dia del periodo, como fecha: diaDe("2026-10", 12) = "2026-10-12". */
function diaDe(periodo: Periodo, dia: number): string {
  return `${periodo}-${String(dia).padStart(2, "0")}`;
}

/** La hora argentina de un dia, para anotar cuando se mando un mensaje. */
function aLas(fecha: string, hora: string): string {
  return `${fecha.slice(0, 10)}T${hora}:00-03:00`;
}

/** Las cuentas de ejemplo del seed.sql. */
const CUENTAS = ["galeria", "inmobiliaria"];
const CLAVE_DEMO = "demo1234";

/** Entra como la cuenta: desde aca, lib/db ve y carga solo lo suyo. */
async function entrar(usuario: string): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Ver docs/05-setup.md",
    );
  }
  const cliente = createClient(url, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: conReintento(fetch) },
  });
  const { error } = await cliente.auth.signInWithPassword({
    email: mailDeUsuario(usuario),
    password: CLAVE_DEMO,
  });
  if (error) throw new Error(`No se pudo entrar como ${usuario}: ${error.message}`);
  usarClienteFijo(cliente);
}

async function cerrarPeriodo(periodo: Periodo): Promise<number> {
  const resultado = calcularCierre(await traerEntradaCierre(periodo));
  if (resultado.indicesFaltantes.length > 0) {
    const faltan = resultado.indicesFaltantes.map((f) => `${f.tipo} ${f.periodo}`).join(", ");
    throw new Error(`No se puede cerrar ${periodo}: faltan los indices ${faltan}.`);
  }

  await guardarLiquidaciones(
    periodo,
    resultado.liquidaciones.map((l) => ({
      localId: l.localId,
      contratoId: l.contratoId,
      periodo: l.periodo,
      fechaVencimiento: l.fechaVencimiento,
      total: l.total,
      renglones: l.renglones,
    })),
  );

  return resultado.liquidaciones.length;
}

/** El contrato de una propiedad que esta vigente en el mes. */
async function contratoDe(codigo: string, periodo: Periodo) {
  const [locales, contratos] = await Promise.all([traerLocales(), traerContratos()]);
  const local = locales.find((l) => l.codigo === codigo);
  if (!local) throw new Error(`No existe la propiedad ${codigo}.`);
  const contrato = contratos.find(
    (c) => c.localId === local.id && c.fechaInicio.slice(0, 7) <= periodo && c.fechaFin.slice(0, 7) >= periodo,
  );
  return { local, contrato: contrato ?? null };
}

async function cargarArreglos(usuario: string, periodo: Periodo, desfase: number): Promise<number> {
  const delMes = (ARREGLOS[usuario] ?? []).filter((a) => a.mes === desfase);
  for (const a of delMes) {
    const { local, contrato } = await contratoDe(a.codigo, periodo);
    if (a.pagadoPor === "inquilino" && !contrato) throw new Error(`${a.codigo} no tiene contrato en ${periodo}.`);
    await guardarArreglo(
      {
        localId: local.id,
        contratoId: contrato?.id ?? null,
        // El arreglo se hizo el mes anterior al que se descuenta.
        fecha: diaDe(sumarMeses(periodo, -1), a.diaDeLaFecha),
        descripcion: a.descripcion,
        monto: a.monto,
        pagadoPor: a.pagadoPor,
        periodo,
      },
      null,
    );
  }
  return delMes.length;
}

async function perdonar(usuario: string, periodo: Periodo, desfase: number): Promise<number> {
  let perdonadas = 0;
  const liquidaciones = await traerLiquidaciones(periodo);
  for (const p of (PERDONES[usuario] ?? []).filter((x) => x.mes === desfase)) {
    const l = liquidaciones.find((x) => x.codigoLocal === p.codigo);
    if (!l) throw new Error(`${p.codigo} no tiene liquidacion en ${periodo}.`);
    // La consulta trae el tipo como texto; en la base solo hay tipos validos.
    const renglon = renglonDePerdon(l.renglones as Renglon[], p.nota);
    if (!renglon) throw new Error(`La liquidacion de ${p.codigo} en ${periodo} no tiene mora para perdonar.`);
    await perdonarMora(l.id, l.contratoId, periodo, p.nota, renglon);
    perdonadas++;
  }
  return perdonadas;
}

async function cobrarPeriodo(
  periodo: Periodo,
  conductas: Record<string, Conducta>,
): Promise<{ pagos: number; impagos: number }> {
  const liquidaciones = await traerLiquidaciones(periodo);
  let pagos = 0;
  let impagos = 0;

  for (const l of liquidaciones) {
    const conducta = conductas[l.codigoLocal] ?? { tipo: "completo" as const };
    const vence = l.fechaVencimiento.slice(0, 10);

    if (conducta.tipo === "nada") {
      impagos++;
      continue;
    }

    if (conducta.tipo === "parcial") {
      await registrarPago(l.id, redondear(l.total * conducta.porcion), vence, "transferencia");
      pagos++;
      impagos++;
      continue;
    }

    if (conducta.tipo === "dos_cuotas") {
      const primera = redondear(l.total * 0.5);
      await registrarPago(l.id, primera, vence, "transferencia");
      await registrarPago(l.id, redondear(l.total - primera), sumarDias(vence, 14), "efectivo");
      pagos += 2;
      continue;
    }

    if (conducta.tipo === "tarde") {
      await registrarPago(
        l.id,
        l.total,
        sumarDias(vence, conducta.diasDeAtraso),
        conducta.medio ?? "transferencia",
      );
      pagos++;
      continue;
    }

    await registrarPago(l.id, l.total, vence, "transferencia");
    pagos++;
  }

  return { pagos, impagos };
}

/** Marca pagadas las rendiciones del mes, como el boton de la pantalla Rendicion. */
async function rendir(periodo: Periodo): Promise<number> {
  const datos = await datosDeRendiciones(periodo);
  const fecha = diaDe(sumarMeses(periodo, 1), DIA_DE_RENDICION);
  for (const r of datos.rendiciones) {
    const id = await guardarRendicionPagada(r, fecha, "transferencia");
    await marcarPagosRendidos(r.pagoIds, id);
  }
  return datos.rendiciones.length;
}

/*
  Lo que ya se mando, para que las pantallas muestren "Mandado por WhatsApp el
  ...". Se escribe directo en la tabla porque la app anota la hora de ahora, y
  aca cada mensaje tiene la fecha en que se habria mandado.
*/
async function anotarMensajes(usuario: string, periodos: Periodo[], rendidos: Periodo[]): Promise<number> {
  const db = clienteServidor();
  const filas: { clave: string; canal: "whatsapp" | "mail"; mandado_el: string }[] = [];

  for (const periodo of periodos) {
    for (const l of await traerLiquidaciones(periodo)) {
      // La liquidacion se manda el dia 1, a la mañana.
      filas.push({ clave: CLAVE_MENSAJE.liquidacion(l.id), canal: "whatsapp", mandado_el: aLas(diaDe(periodo, 1), "10:00") });
    }
  }

  const { data: pagos, error } = await db.from("pago").select("id, fecha");
  if (error) throw new Error(`No se pudieron leer los pagos: ${error.message}`);
  for (const p of pagos ?? []) {
    // El recibo, el mismo dia del pago, a la tarde.
    filas.push({ clave: CLAVE_MENSAJE.recibo(p.id as string), canal: "whatsapp", mandado_el: aLas(p.fecha as string, "18:30") });
  }

  const locales = await traerLocales();
  const propietarios = [...new Set(locales.map((l) => l.propietarioId))];
  for (const periodo of rendidos) {
    for (const propietarioId of propietarios) {
      const fecha = diaDe(sumarMeses(periodo, 1), DIA_DE_RENDICION);
      filas.push({ clave: CLAVE_MENSAJE.rendicion(propietarioId, periodo), canal: "mail", mandado_el: aLas(fecha, "11:00") });
    }
  }

  const pasado = sumarMeses(mesActual(), -1);
  for (const codigo of RECORDATORIOS[usuario] ?? []) {
    const { contrato } = await contratoDe(codigo, pasado);
    if (!contrato) continue;
    filas.push({ clave: CLAVE_MENSAJE.deuda(contrato.locatarioId), canal: "whatsapp", mandado_el: aLas(diaDe(pasado, 20), "09:30") });
  }

  const { error: e2 } = await db.from("mensaje_mandado").insert(filas);
  if (e2) throw new Error(`No se pudieron anotar los mensajes: ${e2.message}`);
  return filas.length;
}

async function main() {
  console.log("Preparando el estado de la demo...");
  const actual = mesActual();

  for (const usuario of CUENTAS) {
    await entrar(usuario);
    console.log(`\nCuenta ${usuario}`);
    const cerrados: Periodo[] = [];
    const rendidos: Periodo[] = [];

    for (const [desfase, conductas] of CONDUCTAS) {
      const periodo = sumarMeses(actual, desfase);
      const arreglos = await cargarArreglos(usuario, periodo, desfase);
      const emitidas = await cerrarPeriodo(periodo);
      const perdonadas = await perdonar(usuario, periodo, desfase);
      const { pagos, impagos } = await cobrarPeriodo(periodo, conductas);
      cerrados.push(periodo);

      // La rendicion del mes pasado queda sin pagar: se marca en vivo.
      let rendiciones = 0;
      if (desfase < -1) {
        rendiciones = await rendir(periodo);
        rendidos.push(periodo);
      }

      const extras = [
        arreglos ? `${arreglos} arreglo` : "",
        perdonadas ? `${perdonadas} mora perdonada` : "",
        rendiciones ? `${rendiciones} rendiciones pagadas` : "rendicion sin pagar",
      ].filter(Boolean);
      console.log(
        `  ${periodo}  ${String(emitidas).padStart(2)} liquidaciones  ` +
          `${String(pagos).padStart(2)} pagos  ${impagos} con saldo  · ${extras.join(" · ")}`,
      );
    }

    const mensajes = await anotarMensajes(usuario, cerrados, rendidos);
    console.log(`  ${mensajes} mensajes anotados como mandados`);
  }

  console.log(`\n${actual} queda abierto: es el mes que se cierra en vivo.`);
}

await main();
