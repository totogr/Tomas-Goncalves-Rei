"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clienteServidor } from "@/lib/db/cliente";
import { COOKIE_PROPIETARIO } from "@/lib/filtro";
import { COOKIE_PERIODO } from "@/lib/periodo";
import {
  mailDeUsuario,
  mensajeDeErrorAuth,
  normalizarUsuario,
  validarEntrada,
  validarRegistro,
} from "@/lib/dominio/cuentas";
import type { EstadoEntrada } from "./estado";

function datos(formData: FormData): { usuario: string; clave: string } {
  return {
    usuario: normalizarUsuario(String(formData.get("usuario") ?? "")),
    clave: String(formData.get("clave") ?? ""),
  };
}

export async function entrar(_previo: EstadoEntrada, formData: FormData): Promise<EstadoEntrada> {
  const { usuario, clave } = datos(formData);
  const invalido = validarEntrada({ usuario, clave });
  if (invalido) return { error: invalido };

  const { error } = await clienteServidor().auth.signInWithPassword({
    email: mailDeUsuario(usuario),
    password: clave,
  });
  if (error) return { error: mensajeDeErrorAuth(error) };
  redirect("/");
}

export async function registrarse(
  _previo: EstadoEntrada,
  formData: FormData,
): Promise<EstadoEntrada> {
  const { usuario, clave } = datos(formData);
  const clave2 = String(formData.get("clave2") ?? "");
  const invalido = validarRegistro({ usuario, clave, clave2 });
  if (invalido) return { error: invalido };

  const { data, error } = await clienteServidor().auth.signUp({
    email: mailDeUsuario(usuario),
    password: clave,
  });
  if (error) return { error: mensajeDeErrorAuth(error) };
  // Con "Confirm email" prendido en Supabase, signUp no deja la sesion abierta.
  if (!data.session) {
    return { error: "La cuenta se creó, pero no se pudo iniciar la sesión. Probá entrar." };
  }
  redirect("/");
}

export async function salir(): Promise<void> {
  await clienteServidor().auth.signOut();
  // El filtro y el mes son de esta cuenta: la proxima que entre arranca en
  // "Todos" y en el mes actual.
  const almacen = await cookies();
  almacen.delete(COOKIE_PROPIETARIO);
  almacen.delete(COOKIE_PERIODO);
  redirect("/login");
}
