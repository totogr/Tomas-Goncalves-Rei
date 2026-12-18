import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { conReintento } from "./reintento";

/*
  Cliente de Supabase para el servidor, con la sesion de quien entro. La base
  le aplica RLS y le devuelve solo lo de su cuenta: las consultas no filtran
  por cuenta, lo hace la base.

  Usa la publishable key y no la secret: la secret saltea RLS. NUNCA importar
  esto desde un componente de cliente ("use client").
*/

let fijo: SupabaseClient | null = null;

/**
 * Solo para los scripts (`npm run db:demo`), que no tienen cookies: a partir
 * de aca, la capa de datos usa este cliente, ya logueado.
 */
export function usarClienteFijo(cliente: SupabaseClient): void {
  fijo = cliente;
}

export function clienteServidor(): SupabaseClient {
  if (fijo) return fijo;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. " +
        "Ver docs/05-setup.md",
    );
  }

  // Las cookies se leen recien cuando el cliente las pide: asi la funcion
  // sigue siendo sincronica y ninguna consulta cambia.
  return createServerClient(url, clave, {
    global: { fetch: conReintento(fetch) },
    cookies: {
      async getAll() {
        return (await cookies()).getAll();
      },
      async setAll(aGuardar) {
        try {
          const almacen = await cookies();
          for (const { name, value, options } of aGuardar) almacen.set(name, value, options);
        } catch {
          // Un Server Component no puede escribir cookies. No hace falta: la
          // sesion ya la renovo el proxy antes de llegar aca.
        }
      },
    },
  });
}
