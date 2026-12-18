import "server-only";
import { clienteServidor } from "./cliente";
import {
  aContrato,
  aGasto,
  aGrupoGastos,
  aIndices,
  aLocal,
  aLocatario,
  aPagoServicio,
  aParametros,
  aPropietario,
  aServicio,
  aRendicionPagada,
  aArreglo,
} from "./mapeo";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { diasDelPeriodo, fechaArgentina, sumarMeses } from "@/lib/dominio/periodos";
import { totalGastosPorGrupo } from "@/lib/dominio/prorrateo";
import {
  montoComisionable,
  type LiquidacionAnteriorARendir,
  type PagoARendir,
  type RendicionPagada,
} from "@/lib/dominio/rendicion";
import { activoEn } from "@/lib/dominio/bajas";
import type { EntradaCierre } from "@/lib/dominio/cierre";
import type {
  Contrato,
  Fecha,
  Gasto,
  GrupoGastos,
  Indices,
  Local,
  Locatario,
  PagoServicio,
  Parametros,
  Periodo,
  Propietario,
  Renglon,
  Servicio,
} from "@/lib/dominio/tipos";
import type { LiquidacionParaDocumentos, PagoConNumero } from "@/lib/dominio/recibo";
import type { DeudaPendiente } from "@/lib/dominio/alertas";
import type { LiquidacionAnterior } from "@/lib/dominio/mora";
import type { LiquidacionDelLocal } from "@/lib/dominio/historial";
import type { Canal, MensajeMandado } from "@/lib/mensajes";
import { arreglosPorContrato } from "@/lib/dominio/arreglos";
import type { Arreglo } from "@/lib/dominio/arreglos";

/** Ultimo dia real del periodo. No sirve asumir 31: "2026-04-31" no existe. */
function ultimoDiaDelPeriodo(periodo: Periodo): string {
  return `${periodo}-${String(diasDelPeriodo(periodo)).padStart(2, "0")}`;
}

export async function traerLocales(): Promise<Local[]> {
  const { data, error } = await clienteServidor()
    .from("local")
    .select("*")
    .order("codigo");
  if (error) throw new Error(`No se pudieron traer los locales: ${error.message}`);
  return (data ?? []).map(aLocal);
}

export async function traerLocatarios(): Promise<Locatario[]> {
  const { data, error } = await clienteServidor()
    .from("locatario")
    .select("*")
    .order("razon_social");
  if (error) throw new Error(`No se pudieron traer los locatarios: ${error.message}`);
  return (data ?? []).map(aLocatario);
}

export async function traerPropietarios(): Promise<Propietario[]> {
  const { data, error } = await clienteServidor()
    .from("propietario")
    .select("*")
    .order("nombre");
  if (error) throw new Error(`No se pudieron traer los propietarios: ${error.message}`);
  return (data ?? []).map(aPropietario);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** null si no existe. Un id mal formado tambien da null, no un error de Postgres. */
export async function traerPropietario(id: string): Promise<Propietario | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await clienteServidor()
    .from("propietario")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo traer el propietario: ${error.message}`);
  return data ? aPropietario(data) : null;
}

export async function traerGrupos(): Promise<GrupoGastos[]> {
  const { data, error } = await clienteServidor()
    .from("grupo_gastos")
    .select("*")
    .order("nombre");
  if (error) throw new Error(`No se pudieron traer los grupos de gastos: ${error.message}`);
  return (data ?? []).map(aGrupoGastos);
}

export async function traerContratos(): Promise<Contrato[]> {
  const { data, error } = await clienteServidor().from("contrato").select("*");
  if (error) throw new Error(`No se pudieron traer los contratos: ${error.message}`);
  return (data ?? []).map(aContrato);
}

/** Contratos que estuvieron vigentes aunque sea un dia dentro del periodo. */
/** null si no existe. Un id mal formado tambien da null, no un error de Postgres. */
export async function traerContrato(id: string): Promise<Contrato | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await clienteServidor()
    .from("contrato")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo traer el contrato: ${error.message}`);
  return data ? aContrato(data) : null;
}

/** Si ya se liquido algun mes del contrato. Con meses liquidados, las fechas no se corrigen. */
export async function contratoTieneLiquidaciones(id: string): Promise<boolean> {
  const { count, error } = await clienteServidor()
    .from("liquidacion")
    .select("id", { count: "exact", head: true })
    .eq("contrato_id", id);
  if (error) throw new Error(`No se pudieron contar las liquidaciones: ${error.message}`);
  return (count ?? 0) > 0;
}

export async function traerContratosVigentes(periodo: Periodo): Promise<Contrato[]> {
  const { data, error } = await clienteServidor()
    .from("contrato")
    .select("*")
    .lte("fecha_inicio", ultimoDiaDelPeriodo(periodo))
    .gte("fecha_fin", `${periodo}-01`);
  if (error) throw new Error(`No se pudieron traer los contratos: ${error.message}`);
  return (data ?? []).map(aContrato);
}

export async function traerGastos(periodo: Periodo): Promise<Gasto[]> {
  const { data, error } = await clienteServidor()
    .from("gasto")
    .select("*")
    .eq("periodo", periodo)
    .order("concepto");
  if (error) throw new Error(`No se pudieron traer los gastos: ${error.message}`);
  return (data ?? []).map(aGasto);
}

export async function traerFacturacion(
  periodo: Periodo,
): Promise<Map<string, number>> {
  const { data, error } = await clienteServidor()
    .from("facturacion_declarada")
    .select("contrato_id, monto_declarado")
    .eq("periodo", periodo);
  if (error) throw new Error(`No se pudo traer la facturacion: ${error.message}`);
  return new Map(
    (data ?? []).map((f) => [f.contrato_id as string, Number(f.monto_declarado)]),
  );
}

export type LiquidacionConSaldo = {
  id: string;
  localId: string;
  contratoId: string;
  codigoLocal: string;
  periodo: Periodo;
  fechaVencimiento: string;
  total: number;
  cobrado: number;
  saldo: number;
  estado: string;
  /** Con saldo y pasada la fecha de vencimiento. No se guarda: se deduce. */
  vencida: boolean;
  renglones: { tipo: string; descripcion: string; monto: number }[];
  comisionable: number;
  pagos: PagoARendir[];
};

/** El shape crudo que devuelve PostgREST. supabase-js no lo puede inferir
 * solo cuando el select trae tablas embebidas, asi que se lo decimos. */
type FilaLiquidacionCruda = {
  id: string;
  local_id: string;
  contrato_id: string;
  periodo: string;
  fecha_vencimiento: string;
  total: number;
  estado: string;
  local: { codigo: string } | null;
  liquidacion_renglon: { tipo: string; descripcion: string; monto: number }[];
  pago: { id: string; monto: number; rendicion_id?: string | null }[];
};

// "vencida" no se guarda: se deduce. Guardarla obligaria a un proceso que
// recorra la base todos los dias solo para cambiar una etiqueta.
// Va aparte del estado y no lo pisa: una liquidacion puede estar parcial Y
// vencida a la vez, y las dos cosas le importan al que cobra.
function aLiquidacionConSaldo(fila: FilaLiquidacionCruda, hoy: string): LiquidacionConSaldo {
  const cobrado = (fila.pago ?? []).reduce((s, p) => s + Number(p.monto), 0);
  const total = Number(fila.total);
  const saldo = Math.max(0, Math.round((total - cobrado) * 100) / 100);
  const renglones = (fila.liquidacion_renglon ?? []).map((r) => ({
    tipo: r.tipo,
    descripcion: r.descripcion,
    monto: Number(r.monto),
  }));
  return {
    id: fila.id,
    localId: fila.local_id,
    contratoId: fila.contrato_id,
    codigoLocal: fila.local?.codigo ?? "?",
    periodo: fila.periodo,
    fechaVencimiento: fila.fecha_vencimiento,
    total,
    cobrado,
    saldo,
    estado: fila.estado,
    vencida: saldo > 0 && fila.fecha_vencimiento.slice(0, 10) < hoy,
    renglones,
    comisionable: montoComisionable(renglones),
    pagos: (fila.pago ?? []).map((p) => ({
      id: p.id,
      monto: Number(p.monto),
      rendicionId: p.rendicion_id ?? null,
    })),
  };
}

export async function traerLiquidaciones(
  periodo: Periodo,
): Promise<LiquidacionConSaldo[]> {
  const { data, error } = await clienteServidor()
    .from("liquidacion")
    .select(
      "id, local_id, contrato_id, periodo, fecha_vencimiento, total, estado, " +
        "local(codigo), liquidacion_renglon(tipo, descripcion, monto), pago(id, monto, rendicion_id)",
    )
    .eq("periodo", periodo)
    .returns<FilaLiquidacionCruda[]>();
  if (error) throw new Error(`No se pudieron traer las liquidaciones: ${error.message}`);

  const hoy = hoyArgentina();
  return (data ?? []).map((fila) => aLiquidacionConSaldo(fila, hoy));
}

/**
 * Para cada contrato, las liquidaciones de periodos anteriores del mismo
 * inquilino en la misma propiedad, con sus pagos. Asi un inquilino nuevo no
 * hereda la mora del anterior, y el que renueva sigue con la suya.
 */
export async function traerDeudaPorContrato(
  periodo: Periodo,
  contratos: Contrato[],
): Promise<Map<string, LiquidacionAnterior[]>> {
  const { data, error } = await clienteServidor()
    .from("liquidacion")
    .select("periodo, fecha_vencimiento, total, contrato(local_id, locatario_id), pago(fecha, monto)")
    .lt("periodo", periodo)
    .returns<
      {
        periodo: string;
        fecha_vencimiento: string;
        total: number;
        contrato: { local_id: string; locatario_id: string } | null;
        pago: { fecha: string; monto: number }[];
      }[]
    >();
  if (error) throw new Error(`No se pudo traer la deuda: ${error.message}`);

  const porInquilino = new Map<string, LiquidacionAnterior[]>();
  for (const f of data ?? []) {
    if (!f.contrato) continue;
    const clave = `${f.contrato.local_id}:${f.contrato.locatario_id}`;
    const lista = porInquilino.get(clave) ?? [];
    lista.push({
      periodo: f.periodo,
      fechaVencimiento: f.fecha_vencimiento,
      total: Number(f.total),
      pagos: (f.pago ?? []).map((p) => ({ fecha: p.fecha, monto: Number(p.monto) })),
    });
    porInquilino.set(clave, lista);
  }

  return new Map(
    contratos.map((c) => [c.id, porInquilino.get(`${c.localId}:${c.locatarioId}`) ?? []]),
  );
}

export async function traerParametros(): Promise<Parametros> {
  const { data, error } = await clienteServidor().from("parametro").select("*");
  if (error) throw new Error(`No se pudieron traer los parametros: ${error.message}`);
  return aParametros(data ?? []);
}

export async function traerIndices(): Promise<Indices> {
  const { data, error } = await clienteServidor().from("indice").select("tipo, periodo, valor");
  if (error) throw new Error(`No se pudieron traer los indices: ${error.message}`);
  return aIndices(data ?? []);
}

/** Los servicios a controlar, de una propiedad o de todas. Incluye los que se dejaron de controlar. */
export async function traerServicios(localId?: string): Promise<Servicio[]> {
  let consulta = clienteServidor().from("servicio").select("*");
  if (localId) consulta = consulta.eq("local_id", localId);
  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron traer los servicios: ${error.message}`);
  return (data ?? []).map(aServicio);
}

/** Los comprobantes marcados, de un periodo o de todos. */
export async function traerPagosServicios(periodo?: Periodo): Promise<PagoServicio[]> {
  let consulta = clienteServidor().from("servicio_pago").select("servicio_id, periodo, fecha");
  if (periodo) consulta = consulta.eq("periodo", periodo);
  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron traer los pagos de servicios: ${error.message}`);
  return (data ?? []).map(aPagoServicio);
}

/** Contratos con componente variable que todavia no declararon facturacion. */
export async function contratosSinDeclarar(
  periodo: Periodo,
): Promise<{ contratoId: string; codigoLocal: string }[]> {
  const [contratos, declarados, locales] = await Promise.all([
    traerContratosVigentes(periodo),
    traerFacturacion(periodo),
    traerLocales(),
  ]);
  const localPorId = new Map(locales.map((l) => [l.id, l]));

  return contratos
    .filter((c) => c.tieneComponenteVariable && !declarados.has(c.id))
    .map((c) => ({
      contratoId: c.id,
      codigoLocal: localPorId.get(c.localId)?.codigo ?? "?",
    }));
}

/** Liquidaciones con saldo, de cualquier periodo. Para los avisos de deuda. */
/** Cuando vence cada liquidacion, de cualquier periodo. Para los avisos de servicios. */
export async function traerVencimientos(): Promise<
  { localId: string; periodo: Periodo; fechaVencimiento: string }[]
> {
  const { data, error } = await clienteServidor()
    .from("liquidacion")
    .select("local_id, periodo, fecha_vencimiento");
  if (error) throw new Error(`No se pudieron traer los vencimientos: ${error.message}`);
  return (data ?? []).map((f) => ({
    localId: f.local_id as string,
    periodo: f.periodo as string,
    fechaVencimiento: String(f.fecha_vencimiento).slice(0, 10),
  }));
}

export async function traerDeudas(): Promise<(DeudaPendiente & { contratoId: string })[]> {
  const { data, error } = await clienteServidor()
    .from("liquidacion")
    .select("id, local_id, contrato_id, periodo, fecha_vencimiento, total, pago(monto)")
    .returns<
      {
        id: string;
        local_id: string;
        contrato_id: string;
        periodo: string;
        fecha_vencimiento: string;
        total: number;
        pago: { monto: number }[];
      }[]
    >();
  if (error) throw new Error(`No se pudieron traer las deudas: ${error.message}`);

  return (data ?? [])
    .map((f) => {
      const cobrado = (f.pago ?? []).reduce((s, p) => s + Number(p.monto), 0);
      return {
        liquidacionId: f.id,
        localId: f.local_id,
        contratoId: f.contrato_id,
        periodo: f.periodo,
        fechaVencimiento: f.fecha_vencimiento,
        saldo: Math.round((Number(f.total) - cobrado) * 100) / 100,
      };
    })
    .filter((d) => d.saldo > 0);
}

export type AlertaResuelta = { resueltaEl: string; nota: string };

export async function traerAlertasResueltas(): Promise<Map<string, AlertaResuelta>> {
  const { data, error } = await clienteServidor()
    .from("alerta_resuelta")
    .select("clave, resuelta_el, nota");
  if (error)
    throw new Error(`No se pudieron traer los avisos resueltos: ${error.message}`);
  return new Map(
    (data ?? []).map((f) => [
      f.clave as string,
      { resueltaEl: f.resuelta_el as string, nota: f.nota as string },
    ]),
  );
}

export type HistorialDelLocal = {
  local: Local;
  locatarioActual: string | null;
  liquidaciones: LiquidacionDelLocal[];
};

type FilaHistorialCruda = {
  id: string;
  periodo: string;
  fecha_vencimiento: string;
  total: number;
  contrato: { locatario: { razon_social: string } | null } | null;
  pago: { fecha: string; monto: number; medio: string }[];
};

/** Todo lo liquidado y cobrado de un local, con cualquier inquilino. */
export async function traerHistorialLocal(
  codigo: string,
  hoy: string,
): Promise<HistorialDelLocal | null> {
  const db = clienteServidor();

  const { data: fila, error: errorLocal } = await db
    .from("local")
    .select("*")
    .eq("codigo", codigo)
    .maybeSingle();
  if (errorLocal) throw new Error(`No se pudo traer el local: ${errorLocal.message}`);
  if (!fila) return null;
  const local = aLocal(fila);

  const [liquidaciones, actual] = await Promise.all([
    db
      .from("liquidacion")
      .select(
        "id, periodo, fecha_vencimiento, total, " +
          "contrato(locatario(razon_social)), pago(fecha, monto, medio)",
      )
      .eq("local_id", local.id)
      .returns<FilaHistorialCruda[]>(),
    db
      .from("contrato")
      .select("locatario(razon_social)")
      .eq("local_id", local.id)
      .lte("fecha_inicio", hoy)
      .gte("fecha_fin", hoy)
      .limit(1)
      .returns<{ locatario: { razon_social: string } | null }[]>(),
  ]);
  if (liquidaciones.error) {
    throw new Error(`No se pudo traer el historial: ${liquidaciones.error.message}`);
  }
  if (actual.error)
    throw new Error(`No se pudo traer el contrato: ${actual.error.message}`);

  return {
    local,
    locatarioActual: actual.data?.[0]?.locatario?.razon_social ?? null,
    liquidaciones: (liquidaciones.data ?? []).map((l) => ({
      id: l.id,
      periodo: l.periodo,
      locatario: l.contrato?.locatario?.razon_social ?? "—",
      fechaVencimiento: l.fecha_vencimiento,
      total: Number(l.total),
      pagos: (l.pago ?? []).map((p) => ({
        fecha: p.fecha,
        monto: Number(p.monto),
        medio: p.medio,
      })),
    })),
  };
}

/**
 * Todo lo que necesita el cierre de un periodo. Lo usan la pantalla de cierre,
 * la accion que lo confirma, la rendicion y el script de la demo: si cambia lo
 * que el cierre necesita, cambia en un solo lugar.
 */
export async function traerEntradaCierre(periodo: Periodo): Promise<EntradaCierre> {
  const [locales, contratos, gastos, grupos, facturacion, parametros, indices, perdonadas, arreglos] =
    await Promise.all([
      traerLocales(),
      traerContratosVigentes(periodo),
      traerGastos(periodo),
      traerGrupos(),
      traerFacturacion(periodo),
      traerParametros(),
      traerIndices(),
      traerMorasPerdonadas(periodo),
      traerArreglosDelMes(periodo),
    ]);
  const deudaPorContrato = await traerDeudaPorContrato(periodo, contratos);

  return {
    periodo,
    // Una propiedad dada de baja no entra en los meses posteriores: no suma
    // gastos de vacias. En su mes y los anteriores, si.
    locales: locales.filter((l) => activoEn(l, periodo)),
    contratos,
    grupos,
    gastosPorGrupo: totalGastosPorGrupo(gastos, periodo),
    facturacionPorContrato: facturacion,
    deudaPorContrato,
    parametros,
    indices,
    moraPerdonadaPorContrato: perdonadas,
    arreglosPorContrato: arreglosPorContrato(arreglos),
  };
}

export type DatosDocumentos = {
  liquidacion: LiquidacionParaDocumentos & { contratoId: string; pagos: PagoConNumero[] };
  local: Local;
  locatario: Locatario | null;
  propietario: Propietario | null;
  servicios: Servicio[];
  pagosServicios: PagoServicio[];
  /** Las liquidaciones de la propiedad en ese periodo, para saber cual lleva los servicios. */
  delMismoMes: { id: string; contratoId: string }[];
  contratos: Contrato[];
};

type FilaDocumentosCruda = {
  id: string;
  local_id: string;
  contrato_id: string;
  periodo: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  total: number;
  liquidacion_renglon: { tipo: Renglon["tipo"]; descripcion: string; monto: number }[];
  pago: { id: string; numero: number; fecha: string; monto: number; medio: string }[];
};

/** Todo lo que llevan la hoja y los recibos de una liquidacion. null si no existe. */
export async function traerDocumentos(id: string): Promise<DatosDocumentos | null> {
  if (!UUID.test(id)) return null;
  const db = clienteServidor();

  const { data: fila, error } = await db
    .from("liquidacion")
    .select(
      "id, local_id, contrato_id, periodo, fecha_emision, fecha_vencimiento, total, " +
        "liquidacion_renglon(tipo, descripcion, monto), pago(id, numero, fecha, monto, medio)",
    )
    .eq("id", id)
    .maybeSingle<FilaDocumentosCruda>();
  if (error) throw new Error(`No se pudo traer la liquidacion: ${error.message}`);
  if (!fila) return null;

  const [filaLocal, contratos, locatarios, servicios, pagosServicios, mismoMes] =
    await Promise.all([
      db.from("local").select("*").eq("id", fila.local_id).single(),
      traerContratos(),
      traerLocatarios(),
      traerServicios(fila.local_id),
      traerPagosServicios(fila.periodo),
      db
        .from("liquidacion")
        .select("id, contrato_id")
        .eq("local_id", fila.local_id)
        .eq("periodo", fila.periodo),
    ]);
  if (filaLocal.error) throw new Error(`No se pudo traer la propiedad: ${filaLocal.error.message}`);
  if (mismoMes.error) throw new Error(`No se pudo traer el mes: ${mismoMes.error.message}`);

  const local = aLocal(filaLocal.data);
  const contrato = contratos.find((c) => c.id === fila.contrato_id);

  return {
    liquidacion: {
      id: fila.id,
      contratoId: fila.contrato_id,
      periodo: fila.periodo,
      fechaEmision: fila.fecha_emision,
      fechaVencimiento: fila.fecha_vencimiento,
      total: Number(fila.total),
      renglones: (fila.liquidacion_renglon ?? []).map((r) => ({
        tipo: r.tipo,
        descripcion: r.descripcion,
        monto: Number(r.monto),
      })),
      pagos: (fila.pago ?? []).map((p) => ({
        id: p.id,
        numero: Number(p.numero),
        fecha: p.fecha.slice(0, 10),
        monto: Number(p.monto),
        medio: p.medio,
      })),
    },
    local,
    locatario: locatarios.find((t) => t.id === contrato?.locatarioId) ?? null,
    propietario: await traerPropietario(local.propietarioId),
    servicios,
    pagosServicios,
    delMismoMes: (mismoMes.data ?? []).map((l) => ({
      id: l.id as string,
      contratoId: l.contrato_id as string,
    })),
    contratos,
  };
}

/** La liquidacion a la que se imputo un pago. null si no existe o es de otra cuenta. */
export async function traerLiquidacionDelPago(pagoId: string): Promise<string | null> {
  if (!UUID.test(pagoId)) return null;
  const { data, error } = await clienteServidor()
    .from("pago")
    .select("liquidacion_id")
    .eq("id", pagoId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo traer el pago: ${error.message}`);
  return data ? (data.liquidacion_id as string) : null;
}

/** null si no existe. Un id mal formado tambien da null, no un error de Postgres. */
export async function traerLocatario(id: string): Promise<Locatario | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await clienteServidor()
    .from("locatario")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo traer el inquilino: ${error.message}`);
  return data ? aLocatario(data) : null;
}

export type PagoDelInquilino = {
  id: string;
  numero: number;
  fecha: string;
  monto: number;
  medio: string;
  periodo: Periodo;
  codigoLocal: string;
};

export type FichaInquilino = {
  locatario: Locatario;
  contratos: Contrato[];
  /** Las propiedades de sus contratos. */
  locales: Local[];
  /** Sus liquidaciones con saldo, de cualquier mes, de la mas vieja a la mas nueva. */
  conSaldo: LiquidacionConSaldo[];
  /** Sus pagos, del mas nuevo al mas viejo. */
  pagos: PagoDelInquilino[];
};

type FilaLiquidacionConPagos = Omit<FilaLiquidacionCruda, "pago"> & {
  pago: { id: string; numero: number; fecha: string; monto: number; medio: string }[];
};

export async function traerFichaInquilino(id: string): Promise<FichaInquilino | null> {
  const locatario = await traerLocatario(id);
  if (!locatario) return null;

  const [todos, todosLocales] = await Promise.all([traerContratos(), traerLocales()]);
  const contratos = todos.filter((c) => c.locatarioId === id);
  const locales = todosLocales.filter((l) => contratos.some((c) => c.localId === l.id));
  if (contratos.length === 0) return { locatario, contratos, locales, conSaldo: [], pagos: [] };

  const { data, error } = await clienteServidor()
    .from("liquidacion")
    .select(
      "id, local_id, contrato_id, periodo, fecha_vencimiento, total, estado, local(codigo), " +
        "liquidacion_renglon(tipo, descripcion, monto), pago(id, numero, fecha, monto, medio)",
    )
    .in("contrato_id", contratos.map((c) => c.id))
    .returns<FilaLiquidacionConPagos[]>();
  if (error) throw new Error(`No se pudieron traer sus liquidaciones: ${error.message}`);

  const hoy = hoyArgentina();
  const filas = data ?? [];
  return {
    locatario,
    contratos,
    locales,
    conSaldo: filas
      .map((f) => aLiquidacionConSaldo(f, hoy))
      .filter((l) => l.saldo > 0)
      .sort((a, b) => a.periodo.localeCompare(b.periodo)),
    pagos: filas
      .flatMap((f) =>
        (f.pago ?? []).map((p) => ({
          id: p.id,
          numero: Number(p.numero),
          fecha: p.fecha.slice(0, 10),
          monto: Number(p.monto),
          medio: p.medio,
          periodo: f.periodo,
          codigoLocal: f.local?.codigo ?? "?",
        })),
      )
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.numero - a.numero),
  };
}

/** Liquidaciones de meses anteriores con algun pago que todavia no se le rindio al dueño. */
export async function traerAnterioresSinRendir(antesDe: Periodo): Promise<LiquidacionAnteriorARendir[]> {
  const { data, error } = await clienteServidor()
    .from("liquidacion")
    .select(
      "id, local_id, contrato_id, periodo, fecha_vencimiento, total, estado, local(codigo), " +
        "liquidacion_renglon(tipo, descripcion, monto), pago(id, monto, rendicion_id)",
    )
    .lt("periodo", antesDe)
    .returns<FilaLiquidacionCruda[]>();
  if (error) throw new Error(`No se pudieron traer los cobros sin rendir: ${error.message}`);

  const hoy = hoyArgentina();
  return (data ?? [])
    .map((f) => aLiquidacionConSaldo(f, hoy))
    .filter((l) => l.pagos.some((p) => p.rendicionId === null));
}

export async function traerRendicionesPagadas(): Promise<RendicionPagada[]> {
  const { data, error } = await clienteServidor().from("rendicion").select("*");
  if (error) throw new Error(`No se pudieron traer las rendiciones: ${error.message}`);
  return (data ?? []).map(aRendicionPagada);
}

export async function traerGasto(id: string): Promise<Gasto | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await clienteServidor().from("gasto").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`No se pudo traer el gasto: ${error.message}`);
  return data ? aGasto(data) : null;
}

export async function traerMorasPerdonadas(periodo: Periodo): Promise<Map<string, string>> {
  const { data, error } = await clienteServidor()
    .from("mora_perdonada")
    .select("contrato_id, nota")
    .eq("periodo", periodo);
  if (error) throw new Error(`No se pudieron traer las moras perdonadas: ${error.message}`);
  return new Map((data ?? []).map((f) => [f.contrato_id as string, f.nota as string]));
}

/** El ultimo envio de cada clave. Las que nunca se mandaron no estan en el mapa. */
export async function traerMensajesMandados(claves: string[]): Promise<Map<string, MensajeMandado>> {
  const mapa = new Map<string, MensajeMandado>();
  const distintas = [...new Set(claves)];
  if (distintas.length === 0) return mapa;
  const { data, error } = await clienteServidor()
    .from("mensaje_mandado")
    .select("clave, canal, mandado_el")
    .in("clave", distintas)
    .order("mandado_el", { ascending: false });
  if (error) throw new Error(`No se pudieron traer los mensajes mandados: ${error.message}`);
  // Vienen del mas nuevo al mas viejo: el primero de cada clave es el ultimo.
  for (const f of data ?? []) {
    const clave = f.clave as string;
    if (mapa.has(clave)) continue;
    mapa.set(clave, {
      canal: f.canal as Canal,
      mandadoEl: fechaArgentina(new Date(f.mandado_el as string)),
    });
  }
  return mapa;
}

/** La firma que va al pie de los mensajes. Vacia si no se cargo. */
export async function traerFirmaMensajes(): Promise<string> {
  const { data, error } = await clienteServidor()
    .from("parametro")
    .select("valor")
    .eq("clave", "firma_mensajes")
    .maybeSingle();
  if (error) throw new Error(`No se pudo traer la firma de los mensajes: ${error.message}`);
  return ((data?.valor as string | undefined) ?? "").trim();
}

export async function traerArreglosDelMes(periodo: Periodo): Promise<Arreglo[]> {
  const { data, error } = await clienteServidor().from("arreglo").select("*").eq("periodo", periodo);
  if (error) throw new Error(`No se pudieron traer los arreglos: ${error.message}`);
  return (data ?? []).map(aArreglo);
}

export async function traerArreglosDeLocal(localId: string): Promise<Arreglo[]> {
  const { data, error } = await clienteServidor()
    .from("arreglo")
    .select("*")
    .eq("local_id", localId)
    .order("fecha", { ascending: false });
  if (error) throw new Error(`No se pudieron traer los arreglos: ${error.message}`);
  return (data ?? []).map(aArreglo);
}

/** La liquidacion de un contrato en un mes, con su saldo. null si ese mes no se cerro. */
export async function traerLiquidacionDelContrato(
  contratoId: string,
  periodo: Periodo,
): Promise<{ id: string; saldo: number } | null> {
  const { data, error } = await clienteServidor()
    .from("liquidacion")
    .select("id, total, pago(monto)")
    .eq("contrato_id", contratoId)
    .eq("periodo", periodo)
    .maybeSingle();
  if (error) throw new Error(`No se pudo traer la liquidacion: ${error.message}`);
  if (!data) return null;
  const cobrado = ((data.pago ?? []) as { monto: number }[]).reduce((s, p) => s + Number(p.monto), 0);
  return { id: data.id as string, saldo: Math.round((Number(data.total) - cobrado) * 100) / 100 };
}

/** Lo retenido del deposito en las salidas de ese mes, por propiedad. */
export async function traerRetenidos(periodo: Periodo): Promise<{ localId: string; monto: number }[]> {
  const { data, error } = await clienteServidor()
    .from("salida")
    .select("retenido, contrato(local_id)")
    .gte("fecha", `${periodo}-01`)
    .lt("fecha", `${sumarMeses(periodo, 1)}-01`);
  if (error) throw new Error(`No se pudo traer lo retenido: ${error.message}`);
  return (data ?? [])
    .filter((f) => Number(f.retenido) > 0)
    .map((f) => ({
      localId: (f.contrato as unknown as { local_id: string }).local_id,
      monto: Number(f.retenido),
    }));
}

export type SalidaGuardada = {
  id: string;
  contratoId: string;
  fecha: Fecha;
  deposito: number;
  deudaCubierta: number;
  retenido: number;
  devuelto: number;
  medioDevolucion: string;
  descuentos: { concepto: string; monto: number }[];
  pagos: { id: string; numero: number; liquidacionId: string; monto: number; rendicionId: string | null }[];
};

export async function traerSalida(contratoId: string): Promise<SalidaGuardada | null> {
  if (!UUID.test(contratoId)) return null;
  const db = clienteServidor();
  const { data, error } = await db
    .from("salida")
    .select("*, salida_descuento(concepto, monto)")
    .eq("contrato_id", contratoId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo traer la salida: ${error.message}`);
  if (!data) return null;
  const { data: pagos, error: e2 } = await db
    .from("pago")
    .select("id, numero, liquidacion_id, monto, rendicion_id")
    .eq("salida_id", data.id)
    .order("numero");
  if (e2) throw new Error(`No se pudieron traer los cobros de la salida: ${e2.message}`);
  return {
    id: data.id,
    contratoId: data.contrato_id,
    fecha: String(data.fecha).slice(0, 10),
    deposito: Number(data.deposito),
    deudaCubierta: Number(data.deuda_cubierta),
    retenido: Number(data.retenido),
    devuelto: Number(data.devuelto),
    medioDevolucion: data.medio_devolucion,
    descuentos: ((data.salida_descuento ?? []) as { concepto: string; monto: number }[]).map((d) => ({
      concepto: d.concepto,
      monto: Number(d.monto),
    })),
    pagos: (pagos ?? []).map((p) => ({
      id: p.id as string,
      numero: Number(p.numero),
      liquidacionId: p.liquidacion_id as string,
      monto: Number(p.monto),
      rendicionId: (p.rendicion_id as string | null) ?? null,
    })),
  };
}

export async function traerContratosConSalida(): Promise<Set<string>> {
  const { data, error } = await clienteServidor().from("salida").select("contrato_id");
  if (error) throw new Error(`No se pudieron traer las salidas: ${error.message}`);
  return new Set((data ?? []).map((f) => f.contrato_id as string));
}
