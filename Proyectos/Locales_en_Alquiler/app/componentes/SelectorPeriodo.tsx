"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { CAMPO, ETIQUETA } from "./ui";

const ESPERA_MS = 500;
const MES = /^\d{4}-(0[1-9]|1[0-2])$/;

/*
  Selector de mes: al cambiarlo, la pantalla se actualiza sola, sin boton.

  Mientras se tipea el año, el campo pasa por valores como "0002-10": se espera
  medio segundo sin cambios y se descartan los años anteriores a 2000, para no
  navegar con cada tecla.

  El mes que muestra queda guardado (cookie de sesion, ver lib/periodo.ts):
  al pasar a otra pantalla desde el menu se sigue viendo el mismo mes.
*/
export function SelectorPeriodo({
  periodo,
  ocultos = {},
}: {
  periodo: string;
  /** Otros parametros de la URL que no se tienen que perder al cambiar de mes. */
  ocultos?: Record<string, string>;
}) {
  const router = useRouter();
  const ruta = usePathname();
  const [cargando, iniciar] = useTransition();
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    document.cookie = `periodo=${periodo}; path=/; SameSite=Lax`;
  }, [periodo]);

  function alCambiar(valor: string) {
    if (espera.current) clearTimeout(espera.current);
    if (!MES.test(valor) || Number(valor.slice(0, 4)) < 2000) return;
    espera.current = setTimeout(() => {
      const parametros = new URLSearchParams({ ...ocultos, periodo: valor });
      iniciar(() => router.push(`${ruta}?${parametros}`));
    }, ESPERA_MS);
  }

  return (
    <label className="text-sm">
      <span className={ETIQUETA}>Período</span>
      <input
        // Si otra pantalla trae otro mes por la URL, el campo lo toma.
        key={periodo}
        type="month"
        name="periodo"
        defaultValue={periodo}
        onChange={(e) => alCambiar(e.target.value)}
        aria-busy={cargando}
        className={`${CAMPO} ${cargando ? "opacity-60" : ""}`}
      />
    </label>
  );
}
