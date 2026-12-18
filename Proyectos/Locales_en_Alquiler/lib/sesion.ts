import "server-only";
import { cache } from "react";
import { clienteServidor } from "@/lib/db/cliente";
import { usuarioDeMail } from "@/lib/dominio/cuentas";

export type Usuario = { id: string; usuario: string };

/**
 * Quien entro, o null. Para mostrarlo (el menu), no para proteger datos: eso
 * lo hacen el proxy y RLS. React lo memoriza: una consulta por pedido.
 */
export const usuarioActual = cache(async (): Promise<Usuario | null> => {
  const { data } = await clienteServidor().auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, usuario: usuarioDeMail(String(claims.email ?? "")) };
});
