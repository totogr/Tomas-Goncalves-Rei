"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CAMPO, ETIQUETA } from "@/app/componentes/ui";

/** Grupo de gastos: al elegir otro, la pantalla se actualiza sola. */
export function SelectorGrupo({
  grupos,
  elegido,
  periodo,
}: {
  grupos: { id: string; texto: string }[];
  elegido: string;
  periodo: string;
}) {
  const router = useRouter();
  const [cargando, iniciar] = useTransition();

  return (
    <label className="text-sm">
      <span className={ETIQUETA}>Grupo</span>
      <select
        key={elegido}
        defaultValue={elegido}
        onChange={(e) => {
          const parametros = new URLSearchParams({ periodo, grupo: e.target.value });
          iniciar(() => router.push(`/gastos?${parametros}`));
        }}
        aria-busy={cargando}
        className={`${CAMPO} ${cargando ? "opacity-60" : ""}`}
      >
        {grupos.map((g) => (
          <option key={g.id} value={g.id}>
            {g.texto}
          </option>
        ))}
      </select>
    </label>
  );
}
