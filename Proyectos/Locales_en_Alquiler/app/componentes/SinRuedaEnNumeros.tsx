"use client";

import { useEffect } from "react";

/*
  En la mayoria de los navegadores, girar la rueda del mouse sobre un campo
  numerico con el foco le suma o le resta. Al hacer scroll por la pagina eso
  cambia montos sin querer: si la rueda gira sobre el campo con foco, se le
  saca el foco y el valor queda como estaba.
*/
export function SinRuedaEnNumeros() {
  useEffect(() => {
    function alGirar(evento: WheelEvent) {
      const campo = document.activeElement;
      if (campo instanceof HTMLInputElement && campo.type === "number" && evento.target === campo) {
        campo.blur();
      }
    }
    document.addEventListener("wheel", alGirar, { passive: true });
    return () => document.removeEventListener("wheel", alGirar);
  }, []);
  return null;
}
