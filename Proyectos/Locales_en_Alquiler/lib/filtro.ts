import "server-only";
import { cookies } from "next/headers";
import { propietarioElegido } from "@/lib/dominio/agrupar";

/** Cookie con el id del propietario elegido en el menu. Sin ella: "Todos". */
export const COOKIE_PROPIETARIO = "propietario";

/**
 * El propietario elegido en el menu, o null ("Todos"). Si la cookie apunta a
 * un propietario que esta cuenta no ve, se ignora.
 */
export async function filtroPropietario(propietarios: { id: string }[]): Promise<string | null> {
  const id = (await cookies()).get(COOKIE_PROPIETARIO)?.value;
  return propietarioElegido(id, propietarios);
}
