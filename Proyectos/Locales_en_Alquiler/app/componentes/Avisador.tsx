"use client";

import { CircleCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

const DURACION_MS = 4000;

/** El cartel de abajo a la derecha. Ver lib/aviso.ts. */
export function Avisador({ aviso }: { aviso: string | null }) {
  const [cerrado, setCerrado] = useState<string | null>(null);

  useEffect(() => {
    if (!aviso) return;
    // Ya llego: que no vuelva a aparecer en la proxima pantalla.
    document.cookie = "aviso=; Max-Age=0; path=/";
    const reloj = setTimeout(() => setCerrado(aviso), DURACION_MS);
    return () => clearTimeout(reloj);
  }, [aviso]);

  if (!aviso || aviso === cerrado) return null;
  const mensaje = aviso.slice(aviso.indexOf("|") + 1);

  return (
    <div role="status" className="fixed right-4 bottom-4 z-50 animate-aparecer print:hidden">
      <button
        type="button"
        onClick={() => setCerrado(aviso)}
        className="flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-left text-sm text-white shadow-lg ring-1 ring-white/10"
      >
        <CircleCheck className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden />
        <span>{mensaje}</span>
        <X className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      </button>
    </div>
  );
}
