"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  actualizarPropiedad,
  agregarServicio,
  borrarArreglo,
  fijarBaja,
  guardarArreglo,
  quitarServicio,
} from "@/lib/db/comandos";
import {
  traerArreglosDeLocal,
  traerContratos,
  traerGrupos,
  traerLiquidacionDelContrato,
  traerLocales,
  traerLocatarios,
  traerPropietario,
  traerRendicionesPagadas,
  traerServicios,
} from "@/lib/db/consultas";
import { validarPropiedad } from "@/lib/dominio/propietarios";
import { motivoParaNoDarDeBajaPropiedad } from "@/lib/dominio/bajas";
import { avisar } from "@/lib/aviso";
import { servicioActivo, validarServicio } from "@/lib/dominio/servicios";
import type { MesesServicio } from "@/lib/dominio/tipos";
import { hoy as hoyArgentina, mesActual } from "@/lib/reloj";
import { contratoDelMes, motivoParaNoDescontar } from "@/lib/dominio/arreglos";
import type { QuienPago } from "@/lib/dominio/arreglos";
import { gastosCerrados } from "@/lib/dominio/rendicion";
import { nombrePeriodo } from "@/lib/formato";

function texto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? "").trim();
}

/** Vuelve a la seccion de servicios de la ficha con el resultado en la URL. */
function volver(codigo: string, parametro: string, mensaje: string): never {
  redirect(
    `/propiedades/${encodeURIComponent(codigo)}?${parametro}=${encodeURIComponent(mensaje)}#servicios`,
  );
}

function revalidar(codigo: string): void {
  revalidatePath(`/propiedades/${codigo}`);
  revalidatePath("/cobranzas");
  revalidatePath("/avisos");
}

export async function agregarServicioAccion(formData: FormData): Promise<void> {
  const codigo = texto(formData, "codigo");
  const localId = texto(formData, "localId");
  const nombre = texto(formData, "nombre");
  const meses = texto(formData, "meses");
  const mes = mesActual();

  const activos = (await traerServicios(localId))
    .filter((s) => servicioActivo(s, mes))
    .map((s) => s.nombre);
  const error = validarServicio({ nombre, meses }, activos);
  if (error) volver(codigo, "error", error);

  await agregarServicio(localId, nombre, meses as MesesServicio, mes);
  revalidar(codigo);
  volver(codigo, "servicio", `Se agregó ${nombre}. Desde este mes aparece en Cobranzas.`);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function quitarServicioAccion(formData: FormData): Promise<void> {
  const codigo = texto(formData, "codigo");
  const nombre = texto(formData, "nombre");
  const servicioId = texto(formData, "servicioId");
  if (!UUID.test(servicioId)) volver(codigo, "error", "No se encontró el servicio.");

  await quitarServicio(servicioId, mesActual());
  revalidar(codigo);
  volver(codigo, "servicio", `Se dejó de controlar ${nombre}. Lo ya marcado queda en los meses anteriores.`);
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function numero(formData: FormData, campo: string): number {
  const crudo = texto(formData, campo).replace(",", ".");
  return crudo === "" ? 0 : Number(crudo);
}

/** Vuelve a la ficha con el error arriba de los datos. */
function conError(codigo: string, mensaje: string): never {
  redirect(`/propiedades/${encodeURIComponent(codigo)}?errorDatos=${encodeURIComponent(mensaje)}`);
}

function revalidarTodo(): void {
  revalidatePath("/", "layout");
}

async function localDe(localId: string) {
  return (await traerLocales()).find((l) => l.id === localId) ?? null;
}

export async function editarPropiedad(formData: FormData): Promise<void> {
  const localId = texto(formData, "localId");
  const codigoActual = texto(formData, "codigoActual");
  const borrador = {
    codigo: texto(formData, "codigo"),
    tipo: texto(formData, "tipo"),
    direccion: texto(formData, "direccion"),
    descripcion: texto(formData, "descripcion"),
    superficieM2: numero(formData, "superficie"),
  };

  const otros = (await traerLocales()).filter((l) => l.id !== localId).map((l) => l.codigo);
  const errores = validarPropiedad(borrador, otros);
  const error = Object.values(errores).find(Boolean);
  if (error) conError(codigoActual, error);

  await actualizarPropiedad(localId, borrador);
  await avisar("Se guardaron los datos de la propiedad.");
  revalidarTodo();
  redirect(`/propiedades/${encodeURIComponent(borrador.codigo.trim())}`);
}

export async function darDeBajaPropiedadAccion(formData: FormData): Promise<void> {
  const localId = texto(formData, "localId");
  const codigo = texto(formData, "codigo");
  const fecha = texto(formData, "fecha") || hoyArgentina();
  if (!FECHA.test(fecha)) conError(codigo, "La fecha no es válida.");

  const [local, contratos, locatarios, grupos] = await Promise.all([
    localDe(localId),
    traerContratos(),
    traerLocatarios(),
    traerGrupos(),
  ]);
  if (!local) conError(codigo, "No se encontró la propiedad.");
  const motivo = motivoParaNoDarDeBajaPropiedad(local, contratos, locatarios, grupos, fecha);
  if (motivo) conError(codigo, motivo);

  await fijarBaja("local", localId, fecha);
  await avisar(`Se dio de baja ${local.codigo}. Su historia sigue acá.`);
  revalidarTodo();
  redirect(`/propiedades/${encodeURIComponent(local.codigo)}`);
}

export async function reactivarPropiedad(formData: FormData): Promise<void> {
  const localId = texto(formData, "localId");
  const codigo = texto(formData, "codigo");
  const local = await localDe(localId);
  if (!local) conError(codigo, "No se encontró la propiedad.");

  const propietario = await traerPropietario(local.propietarioId);
  if (propietario?.dadoDeBajaEl) {
    conError(codigo, `Primero reactivá a ${propietario.nombre}, su propietario.`);
  }

  await fijarBaja("local", localId, null);
  await avisar(`${local.codigo} vuelve a estar activa.`);
  revalidarTodo();
  redirect(`/propiedades/${encodeURIComponent(local.codigo)}`);
}

const PERIODO = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Vuelve al panel de arreglos de la ficha con el resultado en la URL. */
function volverAArreglos(codigo: string, parametro: "errorArreglo" | "arreglo", mensaje: string): never {
  redirect(`/propiedades/${encodeURIComponent(codigo)}?${parametro}=${encodeURIComponent(mensaje)}#arreglos`);
}

export async function cargarArreglo(formData: FormData): Promise<void> {
  const codigo = texto(formData, "codigo");
  const localId = texto(formData, "localId");
  const descripcion = texto(formData, "descripcion");
  const monto = Number(texto(formData, "monto"));
  const fecha = texto(formData, "fecha");
  const periodo = texto(formData, "periodo");
  const pagadoPor = texto(formData, "pagadoPor") as QuienPago;

  if (!descripcion) volverAArreglos(codigo, "errorArreglo", "Poné qué se arregló.");
  if (!(monto > 0)) volverAArreglos(codigo, "errorArreglo", "Poné cuánto costó.");
  if (!FECHA.test(fecha) || fecha > hoyArgentina()) volverAArreglos(codigo, "errorArreglo", "La fecha no es válida.");
  if (!PERIODO.test(periodo)) volverAArreglos(codigo, "errorArreglo", "Elegí en qué mes se descuenta.");
  if (pagadoPor !== "inquilino" && pagadoPor !== "administracion") {
    volverAArreglos(codigo, "errorArreglo", "Elegí quién lo pagó.");
  }

  const [contratos, locales, pagadas] = await Promise.all([traerContratos(), traerLocales(), traerRendicionesPagadas()]);
  const local = locales.find((l) => l.id === localId);
  if (!local) volverAArreglos(codigo, "errorArreglo", "No se encontró la propiedad.");
  const contrato = contratoDelMes(localId, contratos, periodo);
  const liquidacion = contrato ? await traerLiquidacionDelContrato(contrato.id, periodo) : null;

  const motivo = motivoParaNoDescontar({
    mes: nombrePeriodo(periodo),
    pagadoPor,
    monto,
    hayContrato: contrato !== null,
    liquidacion,
    rendicionPagada: gastosCerrados(local.propietarioId, periodo, pagadas),
  });
  if (motivo) volverAArreglos(codigo, "errorArreglo", motivo);

  await guardarArreglo(
    {
      localId,
      contratoId: pagadoPor === "inquilino" ? contrato!.id : (contrato?.id ?? null),
      fecha,
      descripcion,
      monto,
      pagadoPor,
      periodo,
    },
    pagadoPor === "inquilino" ? (liquidacion?.id ?? null) : null,
  );
  revalidarTodo();
  volverAArreglos(
    codigo,
    "arreglo",
    pagadoPor === "inquilino"
      ? `Se cargó el arreglo: se le descuenta al inquilino en ${nombrePeriodo(periodo)}.`
      : `Se cargó el arreglo: se descuenta de la rendición de ${nombrePeriodo(periodo)}.`,
  );
}

export async function borrarArregloAccion(formData: FormData): Promise<void> {
  const codigo = texto(formData, "codigo");
  const localId = texto(formData, "localId");
  const arregloId = texto(formData, "arregloId");

  const [arreglos, locales, pagadas] = await Promise.all([
    traerArreglosDeLocal(localId),
    traerLocales(),
    traerRendicionesPagadas(),
  ]);
  const a = arreglos.find((x) => x.id === arregloId);
  const local = locales.find((l) => l.id === localId);
  if (!a || !local) volverAArreglos(codigo, "errorArreglo", "No se encontró el arreglo.");
  if (a.pagadoPor === "administracion" && gastosCerrados(local.propietarioId, a.periodo, pagadas)) {
    volverAArreglos(
      codigo,
      "errorArreglo",
      `La rendición de ${nombrePeriodo(a.periodo)} ya está pagada: deshacela antes de borrar el arreglo.`,
    );
  }

  const liquidacion = a.contratoId ? await traerLiquidacionDelContrato(a.contratoId, a.periodo) : null;
  await borrarArreglo(a, liquidacion?.id ?? null);
  revalidarTodo();
  volverAArreglos(codigo, "arreglo", "Se borró el arreglo.");
}
