"use client";

import { useTransition } from "react";
import { elegirPropietario } from "@/app/acciones";

/** Arriba del menu: ver todo, o solo lo de un propietario en todas las pantallas. */
export function FiltroPropietario({
  propietarios,
  elegido,
}: {
  propietarios: { id: string; nombre: string }[];
  elegido: string | null;
}) {
  const [cargando, iniciar] = useTransition();

  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
        Propietario
      </span>
      <select
        key={elegido ?? ""}
        defaultValue={elegido ?? ""}
        onChange={(e) => {
          const id = e.target.value;
          iniciar(() => elegirPropietario(id));
        }}
        aria-busy={cargando}
        className={`w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white transition focus:border-blue-500 focus:outline-none ${
          cargando ? "opacity-60" : ""
        }`}
      >
        <option value="">Todos</option>
        {propietarios.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nombre}
          </option>
        ))}
      </select>
    </label>
  );
}
