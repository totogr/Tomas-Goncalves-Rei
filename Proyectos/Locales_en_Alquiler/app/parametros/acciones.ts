"use server";

import { revalidatePath } from "next/cache";
import { avisar } from "@/lib/aviso";
import { redirect } from "next/navigation";
import { guardarIndice, guardarParametro } from "@/lib/db/comandos";
import { NOMBRE_INDICE, validarIndice } from "@/lib/dominio/indices";
import { nombrePeriodo } from "@/lib/formato";
import type { TipoIndice } from "@/lib/dominio/tipos";

const CLAVES = ["base_comision", "firma_mensajes"] as const;

export async function guardarParametros(formData: FormData): Promise<void> {
  for (const clave of CLAVES) {
    const valor = formData.get(clave);
    if (valor !== null) {
      await guardarParametro(clave, String(valor).trim().slice(0, 120));
    }
  }
  await avisar("Se guardaron los parámetros.");

  revalidatePath("/", "layout");
}

/*
  Carga o corrige un indice. Vuelve a la seccion de indices con el resultado en
  la URL, como la baja de contratos: es un formulario de tres campos y no vale
  la pena un componente de cliente para mostrar un error.
*/
export async function guardarIndiceAccion(formData: FormData): Promise<void> {
  const tipo = String(formData.get("tipo") ?? "");
  const periodo = String(formData.get("periodo") ?? "");
  const valor = Number(String(formData.get("valor") ?? "").replace(",", "."));

  const error = validarIndice({ tipo, periodo, valor });
  if (error) redirect(`/parametros?error=${encodeURIComponent(error)}#indices`);

  await guardarIndice(tipo as TipoIndice, periodo, valor);

  revalidatePath("/parametros");
  revalidatePath("/cierre");
  revalidatePath("/contratos");
  revalidatePath("/propiedades");
  revalidatePath("/avisos");
  const cargado = `${NOMBRE_INDICE[tipo as TipoIndice]} de ${nombrePeriodo(periodo)}`;
  redirect(`/parametros?indice=${encodeURIComponent(cargado)}#indices`);
}
