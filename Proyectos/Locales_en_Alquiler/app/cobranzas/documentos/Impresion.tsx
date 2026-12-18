"use client";

import { Download, Printer } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from "@/app/componentes/ui";

const DESTINOS = [
  "Original · inquilino",
  "Duplicado · propietario",
  "Triplicado · administración",
];

/*
  El documento (hoja o recibo), repetida una o tres veces. En pantalla se ve una; al
  imprimir por triplicado salen tres, cada una en su pagina y con su
  destinatario abajo. "Descargar PDF" baja el archivo armado en el servidor
  (pdf/route.ts), listo para adjuntar en WhatsApp. El sistema no manda nada.

  `flushSync` hace que las copias esten en la pagina antes de abrir el dialogo
  de impresion; `afterprint` vuelve a una al cerrarlo.
*/
export function Impresion({ pdf, children }: { pdf: string; children: ReactNode }) {
  const [copias, setCopias] = useState(1);

  useEffect(() => {
    const volver = () => setCopias(1);
    window.addEventListener("afterprint", volver);
    return () => window.removeEventListener("afterprint", volver);
  }, []);

  function imprimir(cantidad: number) {
    flushSync(() => setCopias(cantidad));
    window.print();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <button type="button" onClick={() => imprimir(3)} className={BOTON_PRIMARIO}>
          <Printer className="h-4 w-4" aria-hidden />
          Imprimir por triplicado
        </button>
        <a href={pdf} download className={BOTON_SECUNDARIO}>
          <Download className="h-4 w-4" aria-hidden />
          Descargar PDF
        </a>
        <p className="text-xs text-slate-600">
          Para mandarlo por WhatsApp: «Descargar PDF» y adjuntá el archivo en el chat.
        </p>
      </div>

      {DESTINOS.slice(0, copias).map((destino, i) => (
        <article
          key={destino}
          className={`rounded-xl border border-slate-200 bg-white p-8 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none ${
            i < copias - 1 ? "break-after-page" : ""
          }`}
        >
          {children}
          <p className="mt-8 border-t border-dashed border-slate-300 pt-2 text-right text-xs font-medium tracking-wide text-slate-600 uppercase">
            {destino}
          </p>
        </article>
      ))}
    </div>
  );
}
