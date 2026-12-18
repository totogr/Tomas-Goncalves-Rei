"use client";

import { Printer } from "lucide-react";
import { BOTON_CHICO } from "@/app/componentes/ui";

export function BotonImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className={BOTON_CHICO}>
      <Printer className="h-3.5 w-3.5" aria-hidden />
      Imprimir
    </button>
  );
}
