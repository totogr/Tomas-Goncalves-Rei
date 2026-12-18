import "server-only";
import { cookies } from "next/headers";

/*
  Los carteles de "se guardo". Una accion deja el mensaje en una cookie corta;
  al escribir una cookie en una accion, Next vuelve a dibujar la pagina y sus
  layouts, y el layout se la pasa a Avisador, que la muestra y la borra.

  El valor lleva una marca de tiempo adelante (`<marca>|<mensaje>`): dos
  avisos iguales seguidos (dos pagos del mismo monto) son dos carteles.
*/

const COOKIE_AVISO = "aviso";

export async function avisar(mensaje: string): Promise<void> {
  (await cookies()).set(COOKIE_AVISO, `${Date.now()}|${mensaje}`, {
    path: "/",
    maxAge: 30,
    sameSite: "lax",
  });
}

export async function avisoPendiente(): Promise<string | null> {
  return (await cookies()).get(COOKIE_AVISO)?.value ?? null;
}
