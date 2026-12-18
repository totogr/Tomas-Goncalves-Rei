"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { CampoMonto } from "@/app/componentes/CampoMonto";
import { BOTON_CHICO, BOTON_PRIMARIO, CAMPO, ETIQUETA, Panel } from "@/app/componentes/ui";
import { liquidacionDeSalida } from "@/lib/dominio/salida";
import { MEDIOS_DE_PAGO, nombrePeriodo, pesos } from "@/lib/formato";
import { registrarSalidaAccion } from "./acciones";

type Fila = { clave: number; concepto: string; monto: string };

/*
  La salida con la cuenta en vivo: la misma funcion pura que usa la accion en
  el servidor, asi lo que se ve es lo que se guarda.
*/
export function FormularioSalida({
  contratoId,
  deposito,
  deudas,
  fechaMinima,
  hoy,
}: {
  contratoId: string;
  deposito: number;
  deudas: { liquidacionId: string; periodo: string; saldo: number }[];
  fechaMinima: string;
  hoy: string;
}) {
  const [filas, setFilas] = useState<Fila[]>([{ clave: 0, concepto: "", monto: "" }]);
  const descuentos = filas
    .filter((f) => f.concepto.trim() && Number(f.monto) > 0)
    .map((f) => ({ concepto: f.concepto, monto: Number(f.monto) }));
  const cuenta = liquidacionDeSalida({ deposito, deudas, descuentos });
  const periodoDe = new Map(deudas.map((d) => [d.liquidacionId, d.periodo]));

  function cambiar(clave: number, cambio: Partial<Fila>) {
    setFilas((fs) => fs.map((f) => (f.clave === clave ? { ...f, ...cambio } : f)));
  }

  return (
    <form action={registrarSalidaAccion} className="space-y-5">
      <input type="hidden" name="contratoId" value={contratoId} />

      <Panel className="space-y-4 p-5">
        <h2 className="text-sm font-semibold text-slate-900">Descuentos por daños</h2>
        {filas.map((f) => (
          <div key={f.clave} className="flex flex-wrap items-end gap-3">
            <label className="min-w-48 flex-1 text-sm">
              <span className={ETIQUETA}>Qué</span>
              <input
                name="concepto"
                value={f.concepto}
                onChange={(e) => cambiar(f.clave, { concepto: e.target.value })}
                placeholder="Pintura"
                maxLength={120}
                className={`${CAMPO} w-full`}
              />
            </label>
            <label className="w-40 text-sm">
              <span className={ETIQUETA}>Cuánto</span>
              <CampoMonto
                name="montoDescuento"
                valor={f.monto}
                onCambio={(v) => cambiar(f.clave, { monto: v })}
                placeholder="50.000"
                className={`${CAMPO} w-full text-right`}
              />
            </label>
            <button
              type="button"
              onClick={() => setFilas((fs) => fs.filter((x) => x.clave !== f.clave))}
              className={BOTON_CHICO}
              aria-label="Sacar este descuento"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setFilas((fs) => [...fs, { clave: Date.now(), concepto: "", monto: "" }])}
          className={BOTON_CHICO}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          Agregar otro
        </button>
      </Panel>

      <Panel className="space-y-2 p-5 text-sm">
        <h2 className="text-sm font-semibold text-slate-900">La cuenta</h2>
        <p className="flex justify-between"><span>Depósito</span><span className="tabular-nums">{pesos(cuenta.deposito)}</span></p>
        {cuenta.cubre.map((c) => (
          <p key={c.liquidacionId} className="flex justify-between text-slate-700">
            <span>Cubre lo que debía de {nombrePeriodo(periodoDe.get(c.liquidacionId) ?? "")}</span>
            <span className="tabular-nums">{pesos(-c.monto)}</span>
          </p>
        ))}
        {cuenta.retenido > 0 && (
          <p className="flex justify-between text-slate-700">
            <span>Retenido por daños (va al dueño)</span>
            <span className="tabular-nums">{pesos(-cuenta.retenido)}</span>
          </p>
        )}
        <p className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900">
          <span>A devolver</span>
          <span className="tabular-nums">{pesos(cuenta.aDevolver)}</span>
        </p>
        {cuenta.deudaQueQueda > 0 && (
          <p className="text-amber-800">
            El depósito no alcanza para la deuda: el inquilino sigue debiendo {pesos(cuenta.deudaQueQueda)}.
          </p>
        )}
        {cuenta.descuentosSinCubrir > 0 && (
          <p className="text-amber-800">
            El depósito no alcanza para los daños: faltan {pesos(cuenta.descuentosSinCubrir)}. Arreglalo con el
            inquilino fuera del sistema.
          </p>
        )}
      </Panel>

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className={ETIQUETA}>Fecha de la salida</span>
          <input type="date" name="fecha" defaultValue={hoy} min={fechaMinima} max={hoy} className={CAMPO} />
        </label>
        <label className="text-sm">
          <span className={ETIQUETA}>Cómo se devuelve</span>
          <select name="medio" className={CAMPO}>
            {Object.entries(MEDIOS_DE_PAGO).map(([clave, texto]) => (
              <option key={clave} value={clave}>
                {texto}
              </option>
            ))}
          </select>
        </label>
        <button className={BOTON_PRIMARIO}>Registrar la salida</button>
      </div>
    </form>
  );
}
