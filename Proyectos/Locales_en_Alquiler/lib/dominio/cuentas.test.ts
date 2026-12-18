import { describe, it, expect } from "vitest";
import {
  mailDeUsuario,
  mensajeDeErrorAuth,
  normalizarUsuario,
  usuarioDeMail,
  validarEntrada,
  validarRegistro,
} from "./cuentas";

describe("normalizarUsuario", () => {
  it("recorta y pasa a minusculas", () => {
    expect(normalizarUsuario("  Galeria ")).toBe("galeria");
  });
});

describe("validarRegistro", () => {
  it("si se repite la contraseña, tiene que coincidir", () => {
    expect(validarRegistro({ usuario: "galeria", clave: "demo1234", clave2: "demo1243" })).toBe(
      "Las contraseñas no coinciden.",
    );
    expect(validarRegistro({ usuario: "galeria", clave: "demo1234", clave2: "demo1234" })).toBeNull();
  });

  it("primero avisa del largo, despues de que no coinciden", () => {
    expect(validarRegistro({ usuario: "galeria", clave: "123", clave2: "456" })).toBe(
      "La contraseña tiene que tener 8 caracteres o más.",
    );
  });

  it("acepta un usuario y una contraseña validos", () => {
    expect(validarRegistro({ usuario: "galeria.centro", clave: "demo1234" })).toBeNull();
  });

  it("acepta mayusculas: se guardan en minusculas", () => {
    expect(validarRegistro({ usuario: "Galeria", clave: "demo1234" })).toBeNull();
  });

  it("rechaza usuarios cortos, largos o con caracteres raros", () => {
    const mensaje = "El usuario va de 3 a 30 letras o números (también punto, guion y guion bajo).";
    expect(validarRegistro({ usuario: "ab", clave: "demo1234" })).toBe(mensaje);
    expect(validarRegistro({ usuario: "a".repeat(31), clave: "demo1234" })).toBe(mensaje);
    expect(validarRegistro({ usuario: "mi galeria", clave: "demo1234" })).toBe(mensaje);
    expect(validarRegistro({ usuario: "año", clave: "demo1234" })).toBe(mensaje);
    expect(validarRegistro({ usuario: ".galeria", clave: "demo1234" })).toBe(mensaje);
  });

  it("pide 8 caracteres de contraseña", () => {
    expect(validarRegistro({ usuario: "galeria", clave: "1234567" })).toBe(
      "La contraseña tiene que tener 8 caracteres o más.",
    );
  });
});

describe("validarEntrada", () => {
  it("pide usuario y contraseña", () => {
    expect(validarEntrada({ usuario: " ", clave: "demo1234" })).toBe("Poné tu usuario y tu contraseña.");
    expect(validarEntrada({ usuario: "galeria", clave: "" })).toBe("Poné tu usuario y tu contraseña.");
  });

  it("no valida el formato: eso lo decide la base al entrar", () => {
    expect(validarEntrada({ usuario: "galeria", clave: "x" })).toBeNull();
  });
});

describe("mailDeUsuario / usuarioDeMail", () => {
  it("ida y vuelta", () => {
    expect(mailDeUsuario(" Galeria")).toBe("galeria@cuentas.invalid");
    expect(usuarioDeMail("galeria@cuentas.invalid")).toBe("galeria");
  });

  it("un mail de otro dominio queda entero", () => {
    expect(usuarioDeMail("alguien@ejemplo.com")).toBe("alguien@ejemplo.com");
  });
});

describe("mensajeDeErrorAuth", () => {
  it("usuario repetido", () => {
    expect(mensajeDeErrorAuth({ code: "user_already_exists", status: 422 })).toBe("Ese usuario ya está en uso.");
  });

  it("contraseña incorrecta, sin decir cual de los dos fallo", () => {
    expect(mensajeDeErrorAuth({ code: "invalid_credentials", status: 400 })).toBe(
      "Usuario o contraseña incorrectos.",
    );
  });

  it("demasiados intentos", () => {
    expect(mensajeDeErrorAuth({ code: "over_request_rate_limit", status: 429 })).toBe(
      "Demasiados intentos. Esperá unos minutos.",
    );
    expect(mensajeDeErrorAuth({ status: 429 })).toBe("Demasiados intentos. Esperá unos minutos.");
  });

  it("cualquier otro", () => {
    expect(mensajeDeErrorAuth({ code: "unexpected_failure", status: 500 })).toBe(
      "No se pudo entrar. Probá de nuevo.",
    );
  });
});
