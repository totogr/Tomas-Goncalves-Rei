import { Check } from "lucide-react";
import { CampoMonto } from "@/app/componentes/CampoMonto";
import { CAMPO } from "@/app/componentes/ui";
import { MEDIOS_DE_PAGO } from "@/lib/formato";
import { cobrar } from "./acciones";

/*
  El cobro de una liquidacion: monto (el saldo, por defecto), fecha y medio.
  Lo usan Cobranzas y la ficha del inquilino. Cada cobro es un pago con su
  recibo; un pago no se reparte entre meses (D6 todavia no esta decidida).
*/
export function FormularioCobro({
  liquidacionId,
  saldo,
  hoy,
}: {
  liquidacionId: string;
  saldo: number;
  hoy: string;
}) {
  return (
    <form action={cobrar} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="liquidacionId" value={liquidacionId} />
      <CampoMonto
        name="monto"
        required
        valorInicial={String(saldo)}
        aria-label="Monto del pago"
        className={`${CAMPO} w-32 px-2 py-1 text-right`}
      />
      <input
        name="fecha"
        type="date"
        defaultValue={hoy}
        max={hoy}
        aria-label="Fecha del pago"
        className={`${CAMPO} w-36 px-2 py-1`}
      />
      <select name="medio" aria-label="Medio de pago" className={`${CAMPO} w-auto px-2 py-1`}>
        {Object.entries(MEDIOS_DE_PAGO).map(([clave, texto]) => (
          <option key={clave} value={clave}>
            {texto}
          </option>
        ))}
      </select>
      <button className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[.98]">
        <Check className="h-3.5 w-3.5" aria-hidden />
        Cobrar
      </button>
    </form>
  );
}
