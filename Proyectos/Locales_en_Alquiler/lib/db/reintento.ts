/*
  A veces PostgREST rechaza un token recien emitido con "JWT issued at future":
  su reloj va hasta un segundo atrasado y el token le parece de despues. Pasa
  justo al entrar o registrarse, y el segundo intento ya anda. Para no mostrar
  la pantalla de error, ese caso (y solo ese) se reintenta una vez.
*/

const ESPERA_MS = 1000;

export function conReintento(base: typeof fetch, esperaMs = ESPERA_MS): typeof fetch {
  return async (entrada, opciones) => {
    const respuesta = await base(entrada, opciones);
    if (respuesta.status !== 401) return respuesta;

    const cuerpo = await respuesta
      .clone()
      .json()
      .catch(() => null);
    if (!/issued at future/i.test(String(cuerpo?.message ?? ""))) return respuesta;

    await new Promise((listo) => setTimeout(listo, esperaMs));
    // Next memoriza los GET identicos dentro de un mismo render: repetir el
    // pedido tal cual devolveria el mismo 401 guardado, sin salir a la red.
    // Con una señal propia no lo memoriza y el reintento va de verdad.
    return base(entrada, { ...opciones, signal: opciones?.signal ?? new AbortController().signal });
  };
}
