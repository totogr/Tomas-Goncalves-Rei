/*
  Las cuentas: cada administracion entra con un usuario y una contraseña, y
  ve solo lo suyo. Supabase Auth pide un mail, asi que el usuario se guarda
  como un mail ficticio en un dominio reservado que nunca existe
  (`.invalid`). Nadie lo ve: las pantallas hablan de "usuario".
*/

export const DOMINIO_CUENTAS = "cuentas.invalid";

/** Empieza con letra o numero; despues letras, numeros, punto, guion y guion bajo. */
const USUARIO = /^[a-z0-9][a-z0-9._-]{2,29}$/;
const MINIMO_CLAVE = 8;

/** "Galeria" y "galeria" son la misma cuenta. */
export function normalizarUsuario(texto: string): string {
  return texto.trim().toLowerCase();
}

/**
 * null si se puede crear la cuenta. `clave2` es la contraseña repetida: un
 * error al tipear la primera dejaria al usuario afuera sin darse cuenta.
 */
export function validarRegistro(datos: {
  usuario: string;
  clave: string;
  clave2?: string;
}): string | null {
  if (!USUARIO.test(normalizarUsuario(datos.usuario))) {
    return "El usuario va de 3 a 30 letras o números (también punto, guion y guion bajo).";
  }
  if (datos.clave.length < MINIMO_CLAVE) {
    return `La contraseña tiene que tener ${MINIMO_CLAVE} caracteres o más.`;
  }
  if (datos.clave2 !== undefined && datos.clave2 !== datos.clave) {
    return "Las contraseñas no coinciden.";
  }
  return null;
}

/** null si se puede intentar entrar. El formato no se valida: si no existe, la base lo dice. */
export function validarEntrada(datos: { usuario: string; clave: string }): string | null {
  if (!normalizarUsuario(datos.usuario) || !datos.clave) return "Poné tu usuario y tu contraseña.";
  return null;
}

export function mailDeUsuario(usuario: string): string {
  return `${normalizarUsuario(usuario)}@${DOMINIO_CUENTAS}`;
}

export function usuarioDeMail(mail: string): string {
  const sufijo = `@${DOMINIO_CUENTAS}`;
  return mail.endsWith(sufijo) ? mail.slice(0, -sufijo.length) : mail;
}

/** Lo que se le muestra a la persona por cada error de Supabase Auth. */
export function mensajeDeErrorAuth(error: { code?: string; status?: number }): string {
  if (error.code === "user_already_exists" || error.code === "email_exists") {
    return "Ese usuario ya está en uso.";
  }
  if (error.code === "invalid_credentials") return "Usuario o contraseña incorrectos.";
  if (error.status === 429 || error.code === "over_request_rate_limit") {
    return "Demasiados intentos. Esperá unos minutos.";
  }
  return "No se pudo entrar. Probá de nuevo.";
}
