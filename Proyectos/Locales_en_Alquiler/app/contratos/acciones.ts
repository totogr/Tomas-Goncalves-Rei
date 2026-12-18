"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { actualizarContrato, crearContrato, rescindirContrato } from "@/lib/db/comandos";
import {
  contratoTieneLiquidaciones,
  traerContrato,
  traerContratos,
  traerLocales,
} from "@/lib/db/consultas";
import {
  validarContrato,
  validarEdicion,
  type BorradorContrato,
} from "@/lib/dominio/contratoNuevo";
import { yaTermino } from "@/lib/dominio/estadoContrato";
import { validarRescision } from "@/lib/dominio/rescision";
import { hoy } from "@/lib/reloj";
import type { EstadoAlta } from "./estadoAlta";
import type { TipoActualizacion, TipoMora } from "@/lib/dominio/tipos";

function texto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? "").trim();
}

function numero(formData: FormData, campo: string): number {
  const crudo = texto(formData, campo).replace(",", ".");
  const valor = Number(crudo);
  return Number.isFinite(valor) ? valor : NaN;
}

/*
  El formulario pide porcentajes como los dice la gente ("15") y el dominio los
  guarda como fraccion (0.15). La conversion pasa aca, en el borde: adentro del
  dominio un porcentaje es siempre una fraccion.
*/
function fraccion(formData: FormData, campo: string): number {
  const valor = numero(formData, campo);
  return Number.isFinite(valor) ? valor / 100 : NaN;
}

/** Lo que se cargo en el formulario del contrato, convertido a numeros y fracciones. */
function leerBorrador(formData: FormData): BorradorContrato {
  const tieneComponenteVariable = formData.get("tieneComponenteVariable") === "on";
  // "ninguna" = no se actualiza; si no, el tipo de actualizacion.
  const actualizacion = texto(formData, "actualizacion");
  const seActualiza = actualizacion !== "ninguna";
  const actualizacionTipo = (seActualiza ? actualizacion : "fijo") as TipoActualizacion;
  const moraTipo = texto(formData, "moraTipo") as TipoMora;

  return {
    localId: texto(formData, "localId"),
    rubro: texto(formData, "rubro"),
    locatarioId: texto(formData, "locatarioId"),
    razonSocial: texto(formData, "razonSocial"),
    cuit: texto(formData, "cuit"),
    email: texto(formData, "email"),
    telefono: texto(formData, "telefono"),
    fechaInicio: texto(formData, "fechaInicio"),
    fechaFin: texto(formData, "fechaFin"),
    alquilerBase: numero(formData, "alquilerBase"),
    actualizacionTipo,
    // Sin actualizacion no hay aumento: el resto de los campos de ajuste no cuentan.
    actualizacionPeriodicidadMeses: seActualiza
      ? numero(formData, "actualizacionPeriodicidadMeses")
      : 0,
    // Solo el % fijo lleva porcentaje: con un indice, el aumento sale del indice.
    actualizacionPorcentaje:
      seActualiza && actualizacionTipo === "fijo"
        ? fraccion(formData, "actualizacionPorcentaje")
        : 0,
    actualizacionMesAncla: seActualiza ? numero(formData, "actualizacionMesAncla") : 1,
    tieneComponenteVariable,
    porcentajeFacturacion: tieneComponenteVariable
      ? fraccion(formData, "porcentajeFacturacion")
      : 0,
    diaVencimiento: numero(formData, "diaVencimiento"),
    moraTipo,
    moraTasa: moraTipo === "ninguna" ? 0 : fraccion(formData, "moraTasa"),
    // Vacio = sin deposito. CampoMonto manda el numero sin separadores.
    depositoMonto: texto(formData, "depositoMonto") ? numero(formData, "depositoMonto") : 0,
    depositoRecibidoEl: texto(formData, "depositoRecibidoEl") || null,
  };
}

export async function agregarContrato(
  _previo: EstadoAlta,
  formData: FormData,
): Promise<EstadoAlta> {
  const borrador = leerBorrador(formData);

  // Los contratos que ya tiene ese local: son con los que no se puede pisar.
  const contratos = await traerContratos();
  const vigencias = contratos
    .filter((c) => c.localId === borrador.localId)
    .map((c) => ({ fechaInicio: c.fechaInicio, fechaFin: c.fechaFin }));

  const errores = validarContrato(borrador, vigencias);

  // El formulario no se desmonta entre envios: lo cargado sigue en pantalla.
  if (Object.keys(errores).length > 0) return { errores };

  await crearContrato(borrador);

  const local = (await traerLocales()).find((l) => l.id === borrador.localId);

  revalidatePath("/contratos");
  revalidatePath("/propiedades");

  const periodo = texto(formData, "periodo");
  const aviso = `alta=${encodeURIComponent(local?.codigo ?? "")}`;
  redirect(periodo ? `/contratos?periodo=${periodo}&${aviso}` : `/contratos?${aviso}`);
}

/*
  Baja anticipada de un contrato.

  A diferencia del alta, no usa `useActionState`: es un formulario de un solo
  campo dentro de una fila de la tabla, y montar un componente de cliente por
  fila para mostrar un error de fecha no se paga. El resultado vuelve por la
  URL, igual que el aviso de alta.
*/
export async function darDeBajaContrato(formData: FormData): Promise<void> {
  const contratoId = texto(formData, "contratoId");
  const fechaFin = texto(formData, "fechaFin");
  /*
    El periodo viaja en el formulario para poder devolverlo en la URL. Sin esto
    la pantalla vuelve al mes por defecto y se pierde el hilo justo despues de
    la operacion que mas ganas dan de mirar el cierre.
  */
  const periodo = texto(formData, "periodo");
  const volviendo = (params: string) =>
    periodo ? `/contratos?periodo=${periodo}&${params}` : `/contratos?${params}`;

  const contrato = (await traerContratos()).find((c) => c.id === contratoId);
  if (!contrato) redirect(volviendo("error=No+se+encontró+el+contrato."));

  const errores = validarRescision({ fechaFin }, contrato, hoy());
  if (errores.fechaFin) {
    redirect(volviendo(`error=${encodeURIComponent(errores.fechaFin)}`));
  }

  await rescindirContrato(contratoId, fechaFin);

  const local = (await traerLocales()).find((l) => l.id === contrato.localId);

  revalidatePath("/contratos");
  revalidatePath("/propiedades");
  revalidatePath("/cierre");
  redirect(volviendo(`baja=${encodeURIComponent(local?.codigo ?? "")}`));
}

/*
  Correccion de un contrato. La propiedad y el inquilino no cambian (se toman
  del contrato guardado, no del formulario). Las fechas solo se corrigen si
  todavia no hay meses liquidados: con meses liquidados, se ignoran las que
  lleguen, para que ningun mes ya cobrado cambie de golpe.
*/
export async function editarContrato(
  _previo: EstadoAlta,
  formData: FormData,
): Promise<EstadoAlta> {
  const contrato = await traerContrato(texto(formData, "contratoId"));
  if (!contrato) return { errores: { localId: "No se encontró el contrato." } };
  if (yaTermino(contrato, hoy())) {
    return { errores: { localId: "Este contrato ya terminó: no se edita." } };
  }

  const leido = leerBorrador(formData);
  const bloqueadas = await contratoTieneLiquidaciones(contrato.id);
  const borrador: BorradorContrato = {
    ...leido,
    localId: contrato.localId,
    locatarioId: contrato.locatarioId,
    fechaInicio: bloqueadas ? contrato.fechaInicio : leido.fechaInicio,
    fechaFin: bloqueadas ? contrato.fechaFin : leido.fechaFin,
  };

  const otros = (await traerContratos())
    .filter((c) => c.localId === contrato.localId && c.id !== contrato.id)
    .map((c) => ({ fechaInicio: c.fechaInicio, fechaFin: c.fechaFin }));

  const errores = validarEdicion(borrador, otros);
  if (Object.keys(errores).length > 0) return { errores };

  await actualizarContrato(contrato.id, borrador);

  const local = (await traerLocales()).find((l) => l.id === contrato.localId);

  revalidatePath("/contratos");
  revalidatePath("/propiedades");
  revalidatePath("/cierre");

  const periodo = texto(formData, "periodo");
  const aviso = `editado=${encodeURIComponent(local?.codigo ?? "")}`;
  redirect(periodo ? `/contratos?periodo=${periodo}&${aviso}` : `/contratos?${aviso}`);
}
