"use client";

import { LogIn, UserPlus } from "lucide-react";
import { useActionState, useState } from "react";
import { entrar, registrarse } from "./acciones";
import { ESTADO_ENTRADA_INICIAL } from "./estado";
import { BOTON_PRIMARIO, CAMPO, ETIQUETA } from "@/app/componentes/ui";

/*
  Entrar y registrarse piden lo mismo. Va con <form action> y no con
  enviarSinReiniciar: si alguien envia antes de que cargue el JavaScript, el
  navegador hace un POST a la accion, y no un GET con la contraseña en la URL.
  El reinicio de React vacia la contraseña; el usuario es controlado y queda.
*/
export function FormularioEntrada({ modo }: { modo: "entrar" | "registro" }) {
  const esRegistro = modo === "registro";
  const [estado, accion, enviando] = useActionState(
    esRegistro ? registrarse : entrar,
    ESTADO_ENTRADA_INICIAL,
  );
  const [usuario, setUsuario] = useState("");

  return (
    <form action={accion} className="space-y-4">
      <label className="block">
        <span className={ETIQUETA}>Usuario</span>
        <input
          name="usuario"
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          className={`${CAMPO} w-full`}
        />
      </label>
      <label className="block">
        <span className={ETIQUETA}>Contraseña</span>
        <input
          name="clave"
          type="password"
          required
          autoComplete={esRegistro ? "new-password" : "current-password"}
          className={`${CAMPO} w-full`}
        />
      </label>
      {esRegistro && (
        <label className="block">
          <span className={ETIQUETA}>Repetir contraseña</span>
          <input
            name="clave2"
            type="password"
            required
            autoComplete="new-password"
            className={`${CAMPO} w-full`}
          />
        </label>
      )}
      {esRegistro && (
        <p className="text-xs leading-relaxed text-slate-600">
          El usuario va de 3 a 30 letras o números (también punto, guion y guion bajo). La
          contraseña, de 8 caracteres o más.
        </p>
      )}
      {estado.error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900"
        >
          {estado.error}
        </p>
      )}
      <button
        disabled={enviando}
        className={`${BOTON_PRIMARIO} w-full justify-center disabled:opacity-60`}
      >
        {esRegistro ? (
          <UserPlus className="h-4 w-4" aria-hidden />
        ) : (
          <LogIn className="h-4 w-4" aria-hidden />
        )}
        {esRegistro ? "Crear cuenta" : "Entrar"}
      </button>
    </form>
  );
}
