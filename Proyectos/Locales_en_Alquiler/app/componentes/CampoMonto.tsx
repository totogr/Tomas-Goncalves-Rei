"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from "react";
import {
  formatearMonto,
  mostrarMonto,
  posicionDelCursor,
  significativos,
} from "@/lib/dominio/montos";
import { CAMPO } from "./ui";

/*
  Campo de dinero: muestra "500.000" mientras se escribe "500000" y manda el
  numero limpio en un campo oculto con el `name`, asi que las acciones lo
  siguen leyendo con Number(formData.get(name)).

  Puede ser controlado (`valor` + `onCambio`, como en el formulario del
  contrato) o no (`valorInicial`, como en Cobranzas). Sin controlar, vuelve al
  valor inicial cuando el formulario se reinicia despues de enviarse: al que
  llega despues de la accion (el saldo nuevo), no al de antes.
*/
export function CampoMonto({
  name,
  valor,
  onCambio,
  valorInicial = "",
  required,
  placeholder,
  className = `${CAMPO} text-right`,
  "aria-label": ariaLabel,
}: {
  name: string;
  valor?: string;
  onCambio?: (valor: string) => void;
  valorInicial?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  "aria-label"?: string;
}) {
  const controlado = valor !== undefined;
  // Lo que se escribio, ya formateado. null: todavia nada, se muestra el de afuera.
  const [escrito, setEscrito] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const cursor = useRef<number | null>(null);

  // Si el valor controlado cambia de afuera, se muestra el nuevo.
  const mostrado = controlado
    ? escrito !== null && formatearMonto(escrito).valor === valor
      ? escrito
      : mostrarMonto(valor)
    : (escrito ?? mostrarMonto(valorInicial));

  // Despues de formatear, el cursor vuelve a donde estaba.
  useLayoutEffect(() => {
    if (cursor.current !== null && campo.current) {
      campo.current.setSelectionRange(cursor.current, cursor.current);
      cursor.current = null;
    }
  });

  // React reinicia el formulario despues de una accion: el estado no se entera solo.
  useEffect(() => {
    const formulario = campo.current?.form;
    if (!formulario || controlado) return;
    const volver = () => setEscrito(null);
    formulario.addEventListener("reset", volver);
    return () => formulario.removeEventListener("reset", volver);
  }, [controlado]);

  function cambiar(e: ChangeEvent<HTMLInputElement>) {
    const texto = e.target.value;
    const antes = significativos(texto.slice(0, e.target.selectionStart ?? texto.length));
    const nuevo = formatearMonto(texto);
    cursor.current = posicionDelCursor(nuevo.mostrado, antes);
    setEscrito(nuevo.mostrado);
    onCambio?.(nuevo.valor);
  }

  return (
    <>
      <input
        ref={campo}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={mostrado}
        onChange={cambiar}
        required={required}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={className}
      />
      <input type="hidden" name={name} value={formatearMonto(mostrado).valor} />
    </>
  );
}
