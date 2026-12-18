import "server-only";
import { clienteServidor } from "./cliente";
import { hoy } from "@/lib/reloj";
import { estadoSegunPagos, planDeRecierre } from "@/lib/dominio/recierre";
import type {
  Fecha,
  MesesServicio,
  Periodo,
  Rendicion,
  Renglon,
  TipoActualizacion,
  TipoIndice,
  TipoMora,
} from "@/lib/dominio/tipos";
import type {
  BorradorGrupo,
  BorradorPropiedad,
  BorradorPropietario,
} from "@/lib/dominio/propietarios";
import type { Canal } from "@/lib/mensajes";
import { renglonDeArreglo } from "@/lib/dominio/arreglos";
import type { Arreglo } from "@/lib/dominio/arreglos";
import { MEDIO_DEPOSITO_GARANTIA } from "@/lib/formato";
import type { CuentaDeSalida } from "@/lib/dominio/salida";

export type LiquidacionAGuardar = {
  localId: string;
  contratoId: string;
  periodo: Periodo;
  fechaVencimiento: Fecha;
  total: number;
  renglones: Renglon[];
};

/** Volver a cerrar dejaria sin liquidacion a contratos con cobros. */
export class RecierreBloqueado extends Error {
  constructor(readonly codigos: string[]) {
    super(`Ya tienen cobros: ${codigos.join(", ")}`);
    this.name = "RecierreBloqueado";
  }
}

/*
  Guarda el cierre de un periodo. La primera vez crea las liquidaciones; las
  siguientes actualiza cada una en su lugar (ver lib/dominio/recierre.ts), asi
  los pagos y sus recibos no se pierden. Varias escrituras sin transaccion,
  como el alta de contrato: si fallara a mitad, volver a cerrar lo completa.
*/
export async function guardarLiquidaciones(
  periodo: Periodo,
  liquidaciones: LiquidacionAGuardar[],
): Promise<void> {
  const db = clienteServidor();

  const { data: filas, error: errorLectura } = await db
    .from("liquidacion")
    .select("id, contrato_id, local(codigo), pago(monto)")
    .eq("periodo", periodo)
    .returns<
      { id: string; contrato_id: string; local: { codigo: string } | null; pago: { monto: number }[] }[]
    >();
  if (errorLectura) throw new Error(`No se pudo leer el periodo: ${errorLectura.message}`);

  const cobradoDe = new Map(
    (filas ?? []).map((f) => [f.id, (f.pago ?? []).reduce((s, p) => s + Number(p.monto), 0)]),
  );
  const plan = planDeRecierre(
    (filas ?? []).map((f) => ({
      id: f.id,
      contratoId: f.contrato_id,
      codigoLocal: f.local?.codigo ?? "?",
      conPagos: (f.pago ?? []).length > 0,
    })),
    liquidaciones,
  );
  if (plan.bloqueadas.length > 0) throw new RecierreBloqueado(plan.bloqueadas);

  if (plan.borrar.length > 0) {
    const { error } = await db.from("liquidacion").delete().in("id", plan.borrar);
    if (error) throw new Error(`No se pudieron borrar liquidaciones: ${error.message}`);
  }

  const emision = hoy();
  const nuevaDe = new Map(liquidaciones.map((l) => [l.contratoId, l]));
  const idPorContrato = new Map<string, string>();

  for (const { id, contratoId } of plan.actualizar) {
    const l = nuevaDe.get(contratoId)!;
    const { error } = await db
      .from("liquidacion")
      .update({
        local_id: l.localId,
        fecha_emision: emision,
        fecha_vencimiento: l.fechaVencimiento,
        total: l.total,
        estado: estadoSegunPagos(l.total, cobradoDe.get(id) ?? 0),
      })
      .eq("id", id);
    if (error) throw new Error(`No se pudo actualizar la liquidacion: ${error.message}`);
    idPorContrato.set(contratoId, id);
  }

  if (plan.actualizar.length > 0) {
    const { error } = await db
      .from("liquidacion_renglon")
      .delete()
      .in("liquidacion_id", plan.actualizar.map((a) => a.id));
    if (error) throw new Error(`No se pudieron limpiar los renglones: ${error.message}`);
  }

  const aCrear = plan.crear.map((c) => nuevaDe.get(c)!);
  if (aCrear.length > 0) {
    const { data, error } = await db
      .from("liquidacion")
      .insert(
        aCrear.map((l) => ({
          local_id: l.localId,
          contrato_id: l.contratoId,
          periodo: l.periodo,
          fecha_emision: emision,
          fecha_vencimiento: l.fechaVencimiento,
          total: l.total,
          estado: "emitida",
        })),
      )
      .select("id, contrato_id");
    if (error) throw new Error(`No se pudieron guardar las liquidaciones: ${error.message}`);
    for (const f of data ?? []) idPorContrato.set(f.contrato_id as string, f.id as string);
  }

  const renglones = liquidaciones.flatMap((l) =>
    l.renglones.map((r) => ({
      liquidacion_id: idPorContrato.get(l.contratoId)!,
      tipo: r.tipo,
      descripcion: r.descripcion,
      monto: r.monto,
    })),
  );
  if (renglones.length === 0) return;

  const { error: errorRenglones } = await db.from("liquidacion_renglon").insert(renglones);
  if (errorRenglones) {
    throw new Error(`No se pudieron guardar los renglones: ${errorRenglones.message}`);
  }
}

/** Registra un pago y devuelve su numero de recibo. */
export async function registrarPago(
  liquidacionId: string,
  monto: number,
  fecha: Fecha,
  medio: string,
): Promise<number> {
  const db = clienteServidor();

  const { data: pago, error } = await db
    .from("pago")
    .insert({ liquidacion_id: liquidacionId, monto, fecha, medio })
    .select("numero")
    .single();
  if (error) throw new Error(`No se pudo registrar el pago: ${error.message}`);

  // Recalcular el estado de la liquidacion.
  const { data } = await db
    .from("liquidacion")
    .select("total, pago(monto)")
    .eq("id", liquidacionId)
    .single();

  if (data) {
    const pagos = (data.pago ?? []) as { monto: number }[];
    const cobrado = pagos.reduce((s, p) => s + Number(p.monto), 0);
    const estado = estadoSegunPagos(Number(data.total), cobrado);
    await db.from("liquidacion").update({ estado }).eq("id", liquidacionId);
  }

  return Number(pago.numero);
}

/** Lo que declaro un local con componente variable. Pisa la declaracion anterior. */
export async function guardarFacturacion(
  contratoId: string,
  periodo: Periodo,
  montoDeclarado: number,
): Promise<void> {
  const { error } = await clienteServidor()
    .from("facturacion_declarada")
    .upsert(
      { contrato_id: contratoId, periodo, monto_declarado: montoDeclarado },
      { onConflict: "contrato_id,periodo" },
    );
  if (error) throw new Error(`No se pudo guardar la facturacion: ${error.message}`);
}

export async function guardarGasto(
  grupoId: string,
  periodo: Periodo,
  concepto: string,
  monto: number,
  proveedor: string,
): Promise<void> {
  const { error } = await clienteServidor()
    .from("gasto")
    .insert({ grupo_id: grupoId, periodo, concepto, monto, proveedor });
  if (error) throw new Error(`No se pudo guardar el gasto: ${error.message}`);
}

export async function borrarGasto(id: string): Promise<void> {
  const { error } = await clienteServidor().from("gasto").delete().eq("id", id);
  if (error) throw new Error(`No se pudo borrar el gasto: ${error.message}`);
}

/** Guarda la rendicion pagada con sus numeros congelados. Devuelve su id. */
export async function guardarRendicionPagada(r: Rendicion, pagadaEl: Fecha, medio: string): Promise<string> {
  const { data, error } = await clienteServidor()
    .from("rendicion")
    .insert({
      propietario_id: r.propietarioId,
      periodo: r.periodo,
      total_cobrado: r.totalCobrado,
      cobrado_meses_anteriores: r.cobradoMesesAnteriores,
      total_gastos: r.totalGastos,
      gastos_locales_vacantes: r.gastosLocalesVacantes,
      comision: r.comision,
      neto_al_duenio: r.netoAlDuenio,
      arreglos: r.arreglos,
      retenido_deposito: r.retenidoDeposito,
      fecha: pagadaEl,
      pagada_el: pagadaEl,
      medio,
    })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo guardar la rendicion: ${error.message}`);
  return data.id as string;
}

export async function marcarPagosRendidos(ids: string[], rendicionId: string): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await clienteServidor().from("pago").update({ rendicion_id: rendicionId }).in("id", ids);
  if (error) throw new Error(`No se pudieron marcar los pagos: ${error.message}`);
}

/** Sus pagos vuelven a quedar sin rendir (on delete set null). */
export async function borrarRendicionPagada(id: string): Promise<void> {
  const { error } = await clienteServidor().from("rendicion").delete().eq("id", id);
  if (error) throw new Error(`No se pudo deshacer la rendicion: ${error.message}`);
}

export async function guardarParametro(clave: string, valor: string): Promise<void> {
  const { error } = await clienteServidor()
    .from("parametro")
    .upsert({ clave, valor }, { onConflict: "cuenta_id,clave" });
  if (error) throw new Error(`No se pudo guardar el parametro: ${error.message}`);
}

/** Carga el valor de un indice en un mes. Si ya tenia, lo corrige. */
export async function guardarIndice(
  tipo: TipoIndice,
  periodo: Periodo,
  valor: number,
): Promise<void> {
  const { error } = await clienteServidor()
    .from("indice")
    .upsert({ tipo, periodo, valor }, { onConflict: "cuenta_id,tipo,periodo" });
  if (error) throw new Error(`No se pudo guardar el indice: ${error.message}`);
}

export async function agregarServicio(
  localId: string,
  nombre: string,
  meses: MesesServicio,
  desde: Periodo,
): Promise<void> {
  const { error } = await clienteServidor()
    .from("servicio")
    .insert({ local_id: localId, nombre, meses, desde });
  if (error) throw new Error(`No se pudo agregar el servicio: ${error.message}`);
}

/** No lo borra: deja de controlarlo desde `hasta`, y lo ya marcado queda. */
export async function quitarServicio(servicioId: string, hasta: Periodo): Promise<void> {
  const { error } = await clienteServidor()
    .from("servicio")
    .update({ hasta })
    .eq("id", servicioId);
  if (error) throw new Error(`No se pudo quitar el servicio: ${error.message}`);
}

/** Que trajo el comprobante. Si ya estaba marcado, corrige la fecha. */
export async function marcarServicioPagado(
  servicioId: string,
  periodo: Periodo,
  fecha: Fecha,
): Promise<void> {
  const { error } = await clienteServidor()
    .from("servicio_pago")
    .upsert({ servicio_id: servicioId, periodo, fecha }, { onConflict: "servicio_id,periodo" });
  if (error) throw new Error(`No se pudo marcar el servicio: ${error.message}`);
}

/** Corrige una marca puesta por error: el servicio vuelve a "pendiente" o "debe". */
export async function desmarcarServicio(servicioId: string, periodo: Periodo): Promise<void> {
  const { error } = await clienteServidor()
    .from("servicio_pago")
    .delete()
    .eq("servicio_id", servicioId)
    .eq("periodo", periodo);
  if (error) throw new Error(`No se pudo desmarcar el servicio: ${error.message}`);
}

export type ContratoAGuardar = {
  localId: string;
  rubro: string;
  /** Vacio si hay que dar de alta al locatario. */
  locatarioId: string;
  razonSocial: string;
  cuit: string;
  email: string;
  telefono: string;
  fechaInicio: Fecha;
  fechaFin: Fecha;
  alquilerBase: number;
  actualizacionPeriodicidadMeses: number;
  actualizacionPorcentaje: number;
  actualizacionMesAncla: number;
  tieneComponenteVariable: boolean;
  porcentajeFacturacion: number;
  diaVencimiento: number;
  actualizacionTipo: TipoActualizacion;
  moraTipo: TipoMora;
  moraTasa: number;
  depositoMonto?: number;
  depositoRecibidoEl?: Fecha | null;
};

/*
  Alta de contrato. Son tres escrituras: el locatario (si es nuevo), el contrato,
  y el local que pasa a ocupado. Postgres no las agrupa en una transaccion desde
  aca — si fallara la segunda quedaria un locatario huerfano, que es inofensivo
  y no rompe ninguna pantalla. Para la demo alcanza; en produccion iria en una
  funcion de base.
*/
export async function crearContrato(datos: ContratoAGuardar): Promise<string> {
  const db = clienteServidor();

  let locatarioId = datos.locatarioId;

  if (!locatarioId) {
    const { data, error } = await db
      .from("locatario")
      .insert({
        razon_social: datos.razonSocial.trim(),
        cuit: datos.cuit.trim(),
        email: datos.email.trim(),
        telefono: datos.telefono.trim(),
      })
      .select("id")
      .single();
    if (error) throw new Error(`No se pudo crear el locatario: ${error.message}`);
    locatarioId = data.id as string;
  }

  const { data, error } = await db
    .from("contrato")
    .insert({
      local_id: datos.localId,
      locatario_id: locatarioId,
      fecha_inicio: datos.fechaInicio,
      fecha_fin: datos.fechaFin,
      alquiler_base: datos.alquilerBase,
      actualizacion_periodicidad_meses: datos.actualizacionPeriodicidadMeses,
      actualizacion_porcentaje: datos.actualizacionPorcentaje,
      actualizacion_mes_ancla: datos.actualizacionMesAncla,
      tiene_componente_variable: datos.tieneComponenteVariable,
      porcentaje_facturacion: datos.porcentajeFacturacion,
      dia_vencimiento: datos.diaVencimiento,
      actualizacion_tipo: datos.actualizacionTipo,
      mora_tipo: datos.moraTipo,
      mora_tasa: datos.moraTasa,
      deposito_monto: datos.depositoMonto ?? 0,
      deposito_recibido_el: (datos.depositoMonto ?? 0) > 0 ? datos.depositoRecibidoEl || datos.fechaInicio : null,
    })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo crear el contrato: ${error.message}`);

  // El local toma el rubro del contrato: hasta recien decia "Disponible", que
  // es lo que se muestra en todos los listados. Si esta ocupado o no ya no se
  // guarda: se deduce de los contratos.
  const { error: errorLocal } = await db
    .from("local")
    .update({ descripcion: datos.rubro.trim() })
    .eq("id", datos.localId);
  if (errorLocal) {
    throw new Error(`No se pudo actualizar el rubro del local: ${errorLocal.message}`);
  }

  return data.id as string;
}

/*
  Correccion de un contrato y de los datos de su inquilino. No toca las
  liquidaciones ya guardadas: el cambio rige desde el proximo cierre. Dos
  escrituras sin transaccion, como el alta: si fallara la segunda, el contrato
  queda corregido y el inquilino no, que se arregla volviendo a guardar.
*/
export async function actualizarContrato(
  contratoId: string,
  datos: ContratoAGuardar,
): Promise<void> {
  const db = clienteServidor();

  const { error } = await db
    .from("contrato")
    .update({
      fecha_inicio: datos.fechaInicio,
      fecha_fin: datos.fechaFin,
      alquiler_base: datos.alquilerBase,
      actualizacion_tipo: datos.actualizacionTipo,
      actualizacion_periodicidad_meses: datos.actualizacionPeriodicidadMeses,
      actualizacion_porcentaje: datos.actualizacionPorcentaje,
      actualizacion_mes_ancla: datos.actualizacionMesAncla,
      tiene_componente_variable: datos.tieneComponenteVariable,
      porcentaje_facturacion: datos.porcentajeFacturacion,
      dia_vencimiento: datos.diaVencimiento,
      mora_tipo: datos.moraTipo,
      mora_tasa: datos.moraTasa,
      deposito_monto: datos.depositoMonto ?? 0,
      deposito_recibido_el: (datos.depositoMonto ?? 0) > 0 ? datos.depositoRecibidoEl || datos.fechaInicio : null,
    })
    .eq("id", contratoId);
  if (error) throw new Error(`No se pudo actualizar el contrato: ${error.message}`);

  const { error: errorInquilino } = await db
    .from("locatario")
    .update({
      razon_social: datos.razonSocial.trim(),
      cuit: datos.cuit.trim(),
      email: datos.email.trim(),
      telefono: datos.telefono.trim(),
    })
    .eq("id", datos.locatarioId);
  if (errorInquilino) {
    throw new Error(`No se pudo actualizar el inquilino: ${errorInquilino.message}`);
  }
}

/*
  Baja anticipada: adelanta la fecha de fin del contrato.

  No borra nada y no toca las liquidaciones ya emitidas. El ultimo mes se
  liquida solo hasta la fecha nueva, prorrateado por dias, porque de eso ya se
  encarga `diasVigentesEnPeriodo` en el cierre.

  Guarda el fin que se habia pactado en `fecha_fin_pactada`, que es lo que
  distingue un contrato "dado de baja" de uno "finalizado". Si se adelanta una
  baja ya cargada, se conserva el primer fin pactado y no la baja anterior.

  No escribe ningun estado ni toca el local: los dos se deducen de las fechas
  (ver lib/dominio/estadoContrato.ts).
*/
export async function rescindirContrato(
  contratoId: string,
  fechaFin: Fecha,
): Promise<void> {
  const db = clienteServidor();

  const { data: actual, error: errorLectura } = await db
    .from("contrato")
    .select("fecha_fin, fecha_fin_pactada")
    .eq("id", contratoId)
    .single();
  if (errorLectura) {
    throw new Error(`No se pudo leer el contrato: ${errorLectura.message}`);
  }

  const { error } = await db
    .from("contrato")
    .update({
      fecha_fin: fechaFin,
      fecha_fin_pactada: actual.fecha_fin_pactada ?? actual.fecha_fin,
    })
    .eq("id", contratoId);
  if (error) throw new Error(`No se pudo dar de baja el contrato: ${error.message}`);
}

export async function resolverAlerta(clave: string, nota: string): Promise<void> {
  const { error } = await clienteServidor()
    .from("alerta_resuelta")
    .upsert(
      { clave, nota, resuelta_el: new Date().toISOString() },
      { onConflict: "cuenta_id,clave" },
    );
  if (error) throw new Error(`No se pudo marcar el aviso: ${error.message}`);
}

export async function reabrirAlerta(clave: string): Promise<void> {
  const { error } = await clienteServidor()
    .from("alerta_resuelta")
    .delete()
    .eq("clave", clave);
  if (error) throw new Error(`No se pudo reabrir el aviso: ${error.message}`);
}

export async function anotarMensajeMandado(clave: string, canal: Canal): Promise<void> {
  const { error } = await clienteServidor().from("mensaje_mandado").insert({ clave, canal });
  if (error) throw new Error(`No se pudo anotar el mensaje: ${error.message}`);
}

export async function crearPropietario(datos: BorradorPropietario): Promise<string> {
  const { data, error } = await clienteServidor()
    .from("propietario")
    .insert({
      nombre: datos.nombre.trim(),
      cuit: datos.cuit.trim(),
      email: datos.email.trim(),
      telefono: datos.telefono.trim(),
      comision_porcentaje: datos.comisionPorcentaje,
    })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo crear el propietario: ${error.message}`);
  return data.id as string;
}

export async function actualizarComision(
  propietarioId: string,
  comision: number,
): Promise<void> {
  const { error } = await clienteServidor()
    .from("propietario")
    .update({ comision_porcentaje: comision })
    .eq("id", propietarioId);
  if (error) throw new Error(`No se pudo cambiar la comisión: ${error.message}`);
}

/** Una propiedad nueva nace sin grupo: los gastos se activan armando uno. */
export async function crearPropiedad(
  propietarioId: string,
  datos: BorradorPropiedad,
): Promise<void> {
  const { error } = await clienteServidor()
    .from("local")
    .insert({
      propietario_id: propietarioId,
      codigo: datos.codigo.trim(),
      tipo: datos.tipo,
      direccion: datos.direccion.trim(),
      descripcion: datos.descripcion.trim(),
      superficie_m2: datos.superficieM2,
      coeficiente_gastos: 0,
    });
  if (error) throw new Error(`No se pudo crear la propiedad: ${error.message}`);
}

/*
  Alta o edicion de un grupo de gastos. Son varias escrituras sin transaccion,
  igual que el alta de contrato: si fallara a mitad de camino, alguna propiedad
  quedaria sin grupo, que es inofensivo y se corrige volviendo a guardar.

  El coeficiente solo se toca con el criterio "coeficiente": asi cambiar un
  grupo a "partes iguales" y volver no pierde los coeficientes cargados.
*/
export async function guardarGrupo(datos: BorradorGrupo): Promise<string> {
  const db = clienteServidor();
  let grupoId = datos.id;

  if (grupoId) {
    const { error } = await db
      .from("grupo_gastos")
      .update({ nombre: datos.nombre.trim(), criterio_prorrateo: datos.criterio })
      .eq("id", grupoId);
    if (error) throw new Error(`No se pudo guardar el grupo: ${error.message}`);
  } else {
    const { data, error } = await db
      .from("grupo_gastos")
      .insert({
        propietario_id: datos.propietarioId,
        nombre: datos.nombre.trim(),
        criterio_prorrateo: datos.criterio,
      })
      .select("id")
      .single();
    if (error) throw new Error(`No se pudo crear el grupo: ${error.message}`);
    grupoId = data.id as string;
  }

  // Las que estaban en el grupo y se destildaron quedan sin grupo.
  const elegidas = datos.propiedades.map((p) => p.localId);
  const { data: antes, error: errorLectura } = await db
    .from("local")
    .select("id")
    .eq("grupo_id", grupoId);
  if (errorLectura) throw new Error(`No se pudo leer el grupo: ${errorLectura.message}`);
  const salen = (antes ?? [])
    .map((f) => f.id as string)
    .filter((id) => !elegidas.includes(id));
  if (salen.length > 0) {
    const { error } = await db.from("local").update({ grupo_id: null }).in("id", salen);
    if (error) throw new Error(`No se pudieron sacar propiedades del grupo: ${error.message}`);
  }

  for (const p of datos.propiedades) {
    const cambios =
      datos.criterio === "coeficiente"
        ? { grupo_id: grupoId, coeficiente_gastos: p.coeficiente }
        : { grupo_id: grupoId };
    const { error } = await db.from("local").update(cambios).eq("id", p.localId);
    if (error) throw new Error(`No se pudo sumar la propiedad al grupo: ${error.message}`);
  }

  return grupoId;
}

export async function actualizarPropietario(id: string, datos: BorradorPropietario): Promise<void> {
  const { error } = await clienteServidor()
    .from("propietario")
    .update({
      nombre: datos.nombre.trim(),
      cuit: datos.cuit.trim(),
      email: datos.email.trim(),
      telefono: datos.telefono.trim(),
    })
    .eq("id", id);
  if (error) throw new Error(`No se pudo guardar el propietario: ${error.message}`);
}

export async function actualizarPropiedad(id: string, datos: BorradorPropiedad): Promise<void> {
  const { error } = await clienteServidor()
    .from("local")
    .update({
      codigo: datos.codigo.trim(),
      tipo: datos.tipo,
      direccion: datos.direccion.trim(),
      descripcion: datos.descripcion.trim(),
      superficie_m2: datos.superficieM2,
    })
    .eq("id", id);
  if (error) throw new Error(`No se pudo guardar la propiedad: ${error.message}`);
}

/** Con fecha da de baja; con null reactiva. No borra nada. */
export async function fijarBaja(
  tabla: "propietario" | "local",
  id: string,
  fecha: Fecha | null,
): Promise<void> {
  const { error } = await clienteServidor()
    .from(tabla)
    .update({ dado_de_baja_el: fecha })
    .eq("id", id);
  if (error) throw new Error(`No se pudo cambiar la baja: ${error.message}`);
}

export async function actualizarLocatario(
  id: string,
  datos: { razonSocial: string; cuit: string; email: string; telefono: string },
): Promise<void> {
  const { error } = await clienteServidor()
    .from("locatario")
    .update({
      razon_social: datos.razonSocial.trim(),
      cuit: datos.cuit.trim(),
      email: datos.email.trim(),
      telefono: datos.telefono.trim(),
    })
    .eq("id", id);
  if (error) throw new Error(`No se pudo guardar el inquilino: ${error.message}`);
}

/** Recalcula total y estado de una liquidacion despues de sumarle un monto. */
async function ajustarTotal(liquidacionId: string, diferencia: number): Promise<void> {
  const db = clienteServidor();
  const { data, error } = await db
    .from("liquidacion")
    .select("total, pago(monto)")
    .eq("id", liquidacionId)
    .single();
  if (error) throw new Error(`No se pudo leer la liquidacion: ${error.message}`);
  const total = Math.round((Number(data.total) + diferencia) * 100) / 100;
  const cobrado = ((data.pago ?? []) as { monto: number }[]).reduce((s, p) => s + Number(p.monto), 0);
  const { error: e2 } = await db
    .from("liquidacion")
    .update({ total, estado: estadoSegunPagos(total, cobrado) })
    .eq("id", liquidacionId);
  if (e2) throw new Error(`No se pudo actualizar la liquidacion: ${e2.message}`);
}

/*
  Un arreglo se guarda aparte (el cierre lo vuelve a aplicar). Si el mes ya
  esta cerrado y lo pago el inquilino, tambien se descuenta ya de la
  liquidacion guardada.
*/
export async function guardarArreglo(a: Omit<Arreglo, "id">, liquidacionId: string | null): Promise<void> {
  const db = clienteServidor();
  const { error } = await db.from("arreglo").insert({
    local_id: a.localId,
    contrato_id: a.contratoId,
    fecha: a.fecha,
    descripcion: a.descripcion.trim(),
    monto: a.monto,
    pagado_por: a.pagadoPor,
    periodo: a.periodo,
  });
  if (error) throw new Error(`No se pudo guardar el arreglo: ${error.message}`);
  if (a.pagadoPor !== "inquilino" || !liquidacionId) return;

  const renglon = renglonDeArreglo(a);
  const { error: e2 } = await db.from("liquidacion_renglon").insert({
    liquidacion_id: liquidacionId,
    tipo: renglon.tipo,
    descripcion: renglon.descripcion,
    monto: renglon.monto,
  });
  if (e2) throw new Error(`No se pudo agregar el renglon: ${e2.message}`);
  await ajustarTotal(liquidacionId, renglon.monto);
}

export async function borrarArreglo(a: Arreglo, liquidacionId: string | null): Promise<void> {
  const db = clienteServidor();
  const { error } = await db.from("arreglo").delete().eq("id", a.id);
  if (error) throw new Error(`No se pudo borrar el arreglo: ${error.message}`);
  if (a.pagadoPor !== "inquilino" || !liquidacionId) return;

  // Puede haber dos arreglos iguales: se saca un solo renglon.
  const renglon = renglonDeArreglo(a);
  const { data, error: e1 } = await db
    .from("liquidacion_renglon")
    .select("id")
    .eq("liquidacion_id", liquidacionId)
    .eq("tipo", "arreglo")
    .eq("descripcion", renglon.descripcion)
    .eq("monto", renglon.monto)
    .limit(1);
  if (e1) throw new Error(`No se pudo leer el renglon: ${e1.message}`);
  const id = data?.[0]?.id as string | undefined;
  if (!id) return;
  const { error: e2 } = await db.from("liquidacion_renglon").delete().eq("id", id);
  if (e2) throw new Error(`No se pudo quitar el renglon: ${e2.message}`);
  await ajustarTotal(liquidacionId, -renglon.monto);
}

/*
  Registra la salida: la fila, sus descuentos y los cobros que hace el
  deposito sobre la deuda (medio "Depósito en garantía", con su numero de
  recibo). Sin transaccion, como el resto: si fallara a la mitad, Deshacer
  borra la salida y con ella lo que se alcanzo a guardar.
*/
export async function registrarSalida(e: {
  contratoId: string;
  fecha: Fecha;
  cuenta: CuentaDeSalida;
  descuentos: { concepto: string; monto: number }[];
  medioDevolucion: string;
}): Promise<void> {
  const db = clienteServidor();
  const { data, error } = await db
    .from("salida")
    .insert({
      contrato_id: e.contratoId,
      fecha: e.fecha,
      deposito: e.cuenta.deposito,
      deuda_cubierta: e.cuenta.deudaCubierta,
      retenido: e.cuenta.retenido,
      devuelto: e.cuenta.aDevolver,
      medio_devolucion: e.medioDevolucion,
    })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo guardar la salida: ${error.message}`);
  const salidaId = data.id as string;

  if (e.descuentos.length > 0) {
    const { error: e2 } = await db
      .from("salida_descuento")
      .insert(e.descuentos.map((d) => ({ salida_id: salidaId, concepto: d.concepto.trim(), monto: d.monto })));
    if (e2) throw new Error(`No se pudieron guardar los descuentos: ${e2.message}`);
  }

  for (const c of e.cuenta.cubre) {
    const { error: e3 } = await db.from("pago").insert({
      liquidacion_id: c.liquidacionId,
      fecha: e.fecha,
      monto: c.monto,
      medio: MEDIO_DEPOSITO_GARANTIA,
      salida_id: salidaId,
    });
    if (e3) throw new Error(`No se pudo registrar el cobro con el deposito: ${e3.message}`);
    await ajustarTotal(c.liquidacionId, 0); // recalcula el estado con el cobro nuevo
  }
}

/** Borra la salida: sus descuentos y sus cobros se van en cascada. */
export async function deshacerSalida(salidaId: string, liquidacionIds: string[]): Promise<void> {
  const { error } = await clienteServidor().from("salida").delete().eq("id", salidaId);
  if (error) throw new Error(`No se pudo deshacer la salida: ${error.message}`);
  for (const id of liquidacionIds) await ajustarTotal(id, 0);
}

/*
  Perdonar la mora: se guarda aparte (para que el cierre la vuelva a aplicar)
  y se descuenta ya de la liquidacion guardada, sin volver a cerrar el mes.
*/
export async function perdonarMora(
  liquidacionId: string,
  contratoId: string,
  periodo: Periodo,
  nota: string,
  renglon: Renglon,
): Promise<void> {
  const db = clienteServidor();
  const { error } = await db.from("mora_perdonada").insert({ contrato_id: contratoId, periodo, nota: nota.trim() });
  if (error) throw new Error(`No se pudo perdonar la mora: ${error.message}`);
  const { error: e2 } = await db.from("liquidacion_renglon").insert({
    liquidacion_id: liquidacionId,
    tipo: renglon.tipo,
    descripcion: renglon.descripcion,
    monto: renglon.monto,
  });
  if (e2) throw new Error(`No se pudo agregar el renglon: ${e2.message}`);
  await ajustarTotal(liquidacionId, renglon.monto);
}

export async function deshacerPerdon(liquidacionId: string, contratoId: string, periodo: Periodo): Promise<void> {
  const db = clienteServidor();
  const { data, error } = await db
    .from("liquidacion_renglon")
    .select("monto")
    .eq("liquidacion_id", liquidacionId)
    .eq("tipo", "mora_perdonada");
  if (error) throw new Error(`No se pudo leer el perdon: ${error.message}`);
  const descontado = (data ?? []).reduce((s, r) => s + Number(r.monto), 0);

  const { error: e1 } = await db
    .from("liquidacion_renglon")
    .delete()
    .eq("liquidacion_id", liquidacionId)
    .eq("tipo", "mora_perdonada");
  if (e1) throw new Error(`No se pudo quitar el renglon: ${e1.message}`);
  const { error: e2 } = await db
    .from("mora_perdonada")
    .delete()
    .eq("contrato_id", contratoId)
    .eq("periodo", periodo);
  if (e2) throw new Error(`No se pudo deshacer el perdon: ${e2.message}`);
  await ajustarTotal(liquidacionId, -descontado);
}
