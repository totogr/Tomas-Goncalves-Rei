"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  actualizarComision,
  actualizarPropietario,
  crearPropiedad,
  crearPropietario,
  fijarBaja,
  guardarGrupo,
} from "@/lib/db/comandos";
import { traerLocales, traerPropietario } from "@/lib/db/consultas";
import { motivoParaNoDarDeBajaPropietario } from "@/lib/dominio/bajas";
import { avisar } from "@/lib/aviso";
import { hoy as hoyArgentina } from "@/lib/reloj";
import {
  errorDeComision,
  validarGrupo,
  validarPropiedad,
  validarPropietario,
  type BorradorGrupo,
} from "@/lib/dominio/propietarios";
import type { EstadoGrupo } from "./[id]/grupos/estado";

function texto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? "").trim();
}

function numero(formData: FormData, campo: string): number {
  const crudo = texto(formData, campo).replace(",", ".");
  return crudo === "" ? 0 : Number(crudo);
}

/*
  El formulario pide "5" y el dominio guarda 0.05. La conversion va aca, en el
  borde. Vacio no es 0: es "no lo cargo".
*/
function fraccion(formData: FormData, campo: string): number {
  const crudo = texto(formData, campo).replace(",", ".");
  if (crudo === "") return NaN;
  const valor = Number(crudo);
  return Number.isFinite(valor) ? valor / 100 : NaN;
}

function primerError(errores: Record<string, string | undefined>): string | null {
  return Object.values(errores).find((e): e is string => Boolean(e)) ?? null;
}

function aviso(propietarioId: string, param: string): string {
  return `/propietarios/${propietarioId}?${param}`;
}

export async function darDeAltaPropietario(formData: FormData): Promise<void> {
  const borrador = {
    nombre: texto(formData, "nombre"),
    cuit: texto(formData, "cuit"),
    email: texto(formData, "email"),
    telefono: texto(formData, "telefono"),
    comisionPorcentaje: fraccion(formData, "comision"),
  };

  const error = primerError(validarPropietario(borrador));
  if (error) redirect(`/propietarios/nuevo?error=${encodeURIComponent(error)}`);

  const id = await crearPropietario(borrador);
  revalidatePath("/");
  redirect(aviso(id, "aviso=alta"));
}

export async function cambiarComision(formData: FormData): Promise<void> {
  const propietarioId = texto(formData, "propietarioId");
  const comision = fraccion(formData, "comision");

  const error = errorDeComision(comision);
  if (error) redirect(aviso(propietarioId, `error=${encodeURIComponent(error)}`));

  await actualizarComision(propietarioId, comision);
  revalidatePath("/");
  revalidatePath("/rendicion");
  redirect(aviso(propietarioId, "aviso=comision"));
}

export async function darDeAltaPropiedad(formData: FormData): Promise<void> {
  const propietarioId = texto(formData, "propietarioId");
  const borrador = {
    codigo: texto(formData, "codigo"),
    tipo: texto(formData, "tipo"),
    direccion: texto(formData, "direccion"),
    descripcion: texto(formData, "descripcion"),
    superficieM2: numero(formData, "superficie"),
  };

  const codigos = (await traerLocales()).map((l) => l.codigo);
  const error = primerError(validarPropiedad(borrador, codigos));
  if (error) redirect(aviso(propietarioId, `error=${encodeURIComponent(error)}`));

  await crearPropiedad(propietarioId, borrador);
  revalidatePath("/");
  revalidatePath("/propiedades");
  redirect(aviso(propietarioId, `aviso=propiedad&codigo=${encodeURIComponent(borrador.codigo)}`));
}

export async function guardarGrupoDeGastos(
  _previo: EstadoGrupo,
  formData: FormData,
): Promise<EstadoGrupo> {
  const propietarioId = texto(formData, "propietarioId");
  const criterio = texto(formData, "criterio");
  const elegidas = formData.getAll("propiedad").map(String);

  const borrador: BorradorGrupo = {
    id: texto(formData, "grupoId") || null,
    propietarioId,
    nombre: texto(formData, "nombre"),
    criterio,
    propiedades: elegidas.map((localId) => ({
      localId,
      coeficiente:
        criterio === "coeficiente" ? fraccion(formData, `coeficiente_${localId}`) : 0,
    })),
  };

  const errores = validarGrupo(borrador, await traerLocales());
  // El formulario es controlado: lo cargado sigue en pantalla.
  if (Object.keys(errores).length > 0) return { errores };

  await guardarGrupo(borrador);
  // Todo el sitio: el menu muestra "Gastos" solo si hay algun grupo.
  revalidatePath("/", "layout");
  redirect(aviso(propietarioId, "aviso=grupo"));
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export async function editarPropietario(formData: FormData): Promise<void> {
  const propietarioId = texto(formData, "propietarioId");
  const actual = await traerPropietario(propietarioId);
  if (!actual) redirect("/");

  const borrador = {
    nombre: texto(formData, "nombre"),
    cuit: texto(formData, "cuit"),
    email: texto(formData, "email"),
    telefono: texto(formData, "telefono"),
    comisionPorcentaje: actual.comisionPorcentaje,
  };
  const error = primerError(validarPropietario(borrador));
  if (error) redirect(aviso(propietarioId, `error=${encodeURIComponent(error)}`));

  await actualizarPropietario(propietarioId, borrador);
  await avisar("Se guardaron los datos del propietario.");
  revalidatePath("/", "layout");
  redirect(`/propietarios/${propietarioId}`);
}

export async function darDeBajaPropietarioAccion(formData: FormData): Promise<void> {
  const propietarioId = texto(formData, "propietarioId");
  const fecha = texto(formData, "fecha") || hoyArgentina();
  if (!FECHA.test(fecha)) redirect(aviso(propietarioId, "error=La fecha no es válida."));

  const [propietario, locales] = await Promise.all([traerPropietario(propietarioId), traerLocales()]);
  if (!propietario) redirect("/");
  const motivo = motivoParaNoDarDeBajaPropietario(propietario, locales, fecha);
  if (motivo) redirect(aviso(propietarioId, `error=${encodeURIComponent(motivo)}`));

  await fijarBaja("propietario", propietarioId, fecha);
  await avisar(`Se dio de baja a ${propietario.nombre}. Queda en "Dados de baja", al pie de Propietarios.`);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function reactivarPropietario(formData: FormData): Promise<void> {
  const propietarioId = texto(formData, "propietarioId");
  const propietario = await traerPropietario(propietarioId);
  if (!propietario) redirect("/");

  await fijarBaja("propietario", propietarioId, null);
  await avisar(`${propietario.nombre} vuelve a estar activo.`);
  revalidatePath("/", "layout");
  redirect(`/propietarios/${propietarioId}`);
}
