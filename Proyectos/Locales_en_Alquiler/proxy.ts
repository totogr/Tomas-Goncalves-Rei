import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/*
  La puerta: sin sesion, cualquier pagina lleva a /login; con sesion, /login y
  /registro llevan al inicio. De paso renueva la sesion cuando vence el token,
  porque las paginas no pueden escribir cookies. El aislamiento entre cuentas
  no depende de esto: lo hace RLS en la base.
*/

const DE_ENTRADA = ["/login", "/registro"];

export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(aGuardar, encabezados) {
          for (const { name, value } of aGuardar) request.cookies.set(name, value);
          respuesta = NextResponse.next({ request });
          for (const { name, value, options } of aGuardar) {
            respuesta.cookies.set(name, value, options);
          }
          for (const [nombre, valor] of Object.entries(encabezados)) {
            respuesta.headers.set(nombre, valor);
          }
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims);
  const deEntrada = DE_ENTRADA.includes(request.nextUrl.pathname);

  if (!conSesion && !deEntrada) return redirigir(request, "/login", respuesta);
  if (conSesion && deEntrada) return redirigir(request, "/", respuesta);
  return respuesta;
}

/** Redirige llevando las cookies que se hayan renovado. */
function redirigir(request: NextRequest, destino: string, respuesta: NextResponse) {
  const redireccion = NextResponse.redirect(new URL(destino, request.url));
  for (const cookie of respuesta.cookies.getAll()) redireccion.cookies.set(cookie);
  return redireccion;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
