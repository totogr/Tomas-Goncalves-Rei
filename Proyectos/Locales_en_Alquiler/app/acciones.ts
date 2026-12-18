"use server";

import { revalidatePath } from "next/cache";
import { avisar } from "@/lib/aviso";
import { cookies } from "next/headers";
import { anotarMensajeMandado, reabrirAlerta, resolverAlerta } from "@/lib/db/comandos";
import { esClaveMensaje } from "@/lib/mensajes";
import { COOKIE_PROPIETARIO } from "@/lib/filtro";

export async function resolver(formData: FormData): Promise<void> {
  const clave = String(formData.get("clave") ?? "");
  const nota = String(formData.get("nota") ?? "")
    .trim()
    .slice(0, 200);
  if (!clave) return;
  await resolverAlerta(clave, nota);
  await avisar("Se marcó el aviso como resuelto.");
  revalidatePath("/avisos");
}

export async function reabrir(formData: FormData): Promise<void> {
  const clave = String(formData.get("clave") ?? "");
  if (!clave) return;
  await reabrirAlerta(clave);
  await avisar("Se reabrió el aviso.");
  revalidatePath("/avisos");
}

/*
  Se llama al tocar WhatsApp o Mail, mientras el link se abre en otra pestaña.
  No avisa nada: el que toco ya ve que se abrio. Revalida todo porque el ✓ esta
  en varias pantallas (Cobranzas, la hoja, Avisos...).
*/
export async function anotarMensaje(clave: string, canal: string): Promise<void> {
  if (!esClaveMensaje(clave)) return;
  if (canal !== "whatsapp" && canal !== "mail") return;
  await anotarMensajeMandado(clave, canal);
  revalidatePath("/", "layout");
}

const UN_MES = 60 * 60 * 24 * 30;

/** El filtro de propietario del menu. Un id vacio es "Todos". */
export async function elegirPropietario(id: string): Promise<void> {
  const almacen = await cookies();
  if (id) {
    almacen.set(COOKIE_PROPIETARIO, id, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: UN_MES,
    });
  } else {
    almacen.delete(COOKIE_PROPIETARIO);
  }
  revalidatePath("/", "layout");
}
