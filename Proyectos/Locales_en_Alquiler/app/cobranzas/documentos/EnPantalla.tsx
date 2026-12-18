import { NOMBRE_TIPO } from "@/lib/dominio/propietarios";
import { fechaLegible, medioDePago, nombrePeriodo, numeroRecibo, pesos } from "@/lib/formato";
import type { Renglon } from "@/lib/dominio/tipos";
import type { ServicioDelMes } from "@/lib/dominio/servicios";
import { textoDelServicio, type DatosDelRecibo, type DatosHoja } from "./datos";

/*
  La hoja y el recibo como se ven en pantalla y al imprimir. El PDF
  (DocumentoPdf.tsx) dibuja lo mismo con las piezas de react-pdf: si cambia lo
  que dice uno, cambiar el otro.
*/

function Partes({
  datos,
  texto,
}: {
  datos: DatosHoja | DatosDelRecibo;
  texto: string;
}) {
  const { local, locatario, propietario } = datos;
  const periodo = datos.tipo === "hoja" ? datos.hoja.periodo : datos.recibo.periodo;
  const vence = datos.tipo === "hoja" ? datos.hoja.fechaVencimiento : datos.recibo.fechaVencimiento;
  return (
    <>
      <p className="mt-4 text-sm text-slate-700">
        {texto}{" "}
        <strong className="font-semibold text-slate-900">{locatario?.razonSocial ?? "—"}</strong>
        {locatario?.cuit ? ` (CUIT ${locatario.cuit})` : ""} por cuenta y orden de{" "}
        <strong className="font-semibold text-slate-900">{propietario?.nombre ?? "—"}</strong>.
      </p>
      <p className="mt-1 text-sm text-slate-600">
        {local.codigo} · {NOMBRE_TIPO[local.tipo]}
        {local.direccion ? ` · ${local.direccion}` : ""} · {nombrePeriodo(periodo)} · vence el{" "}
        {fechaLegible(vence)}
      </p>
    </>
  );
}

function Detalle({ renglones, total }: { renglones: Renglon[]; total: number }) {
  return (
    <table className="mt-5 w-full text-sm">
      <tbody className="divide-y divide-slate-200">
        {renglones.map((r, i) => (
          <tr key={i}>
            <td className="py-2 text-slate-700">{r.descripcion}</td>
            <td className="py-2 text-right tabular-nums text-slate-900">{pesos(r.monto)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot className="border-t-2 border-slate-300">
        <tr>
          <td className="py-2 font-semibold text-slate-900">Total del mes</td>
          <td className="py-2 text-right font-semibold tabular-nums text-slate-900">{pesos(total)}</td>
        </tr>
      </tfoot>
    </table>
  );
}

function Servicios({ servicios }: { servicios: ServicioDelMes[] }) {
  if (servicios.length === 0) return null;
  return (
    <div className="mt-5">
      <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
        Servicios del mes (los paga el inquilino directo)
      </p>
      <ul className="mt-1.5 space-y-1 text-sm">
        {servicios.map(({ servicio, estado: e }) => (
          <li key={servicio.id} className="flex justify-between gap-4 text-slate-700">
            <span>{servicio.nombre}</span>
            <span className={e.tipo === "debe" ? "font-semibold text-red-700" : undefined}>
              {textoDelServicio(e)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Saldo({ saldo }: { saldo: number }) {
  return (
    <span className={saldo > 0 ? "text-red-700" : "text-emerald-700"}>
      {saldo > 0 ? `debe ${pesos(saldo)}` : "saldado"}
    </span>
  );
}

export function HojaEnPantalla({ datos }: { datos: DatosHoja }) {
  const { hoja } = datos;
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <p className="text-2xl font-bold tracking-tight text-slate-900">LIQUIDACIÓN</p>
        <p className="text-sm text-slate-600">Emitida el {fechaLegible(hoja.fechaEmision)}</p>
      </header>
      <Partes datos={datos} texto="Liquidación para" />
      <Detalle renglones={hoja.renglones} total={hoja.total} />
      {hoja.recibos.length > 0 ? (
        <div className="mt-5">
          <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">Pagos</p>
          <ul className="mt-1.5 space-y-1 text-sm">
            {hoja.recibos.map((p) => (
              <li key={p.id} className="flex justify-between gap-4 text-slate-700">
                <span>
                  {fechaLegible(p.fecha)} · {medioDePago(p.medio)} · Recibo {numeroRecibo(p.numero)}
                </span>
                <span className="tabular-nums">{pesos(p.monto)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold">
            <span>Saldo</span>
            <Saldo saldo={hoja.saldo} />
          </p>
        </div>
      ) : (
        <p className="mt-5 text-sm font-semibold text-slate-900">
          Vence el {fechaLegible(hoja.fechaVencimiento)}. Total a pagar {pesos(hoja.total)}.
        </p>
      )}
      <Servicios servicios={hoja.servicios} />
    </>
  );
}

export function ReciboEnPantalla({ datos }: { datos: DatosDelRecibo }) {
  const { recibo } = datos;
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-2xl font-bold tracking-tight text-slate-900">RECIBO</p>
          <p className="text-sm text-slate-600">{numeroRecibo(recibo.numero)}</p>
        </div>
        <p className="text-sm text-slate-600">Fecha {fechaLegible(recibo.fecha)}</p>
      </header>
      <Partes datos={datos} texto="Recibí de" />
      <p className="mt-4 text-base text-slate-900">
        la suma de <strong className="font-semibold">{pesos(recibo.monto)}</strong> en{" "}
        {medioDePago(recibo.medio).toLowerCase()}, a cuenta de la liquidación de{" "}
        {nombrePeriodo(recibo.periodo)}.
      </p>
      <Detalle renglones={recibo.renglones} total={recibo.total} />
      <div className="mt-5 space-y-1 text-sm">
        {recibo.pagadoAntes > 0 && (
          <p className="flex justify-between text-slate-700">
            <span>Pagado antes</span>
            <span className="tabular-nums">{pesos(recibo.pagadoAntes)}</span>
          </p>
        )}
        <p className="flex justify-between text-slate-700">
          <span>Este pago</span>
          <span className="tabular-nums">{pesos(recibo.monto)}</span>
        </p>
        <p className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
          <span>Saldo</span>
          <Saldo saldo={recibo.saldoDespues} />
        </p>
      </div>
      <Servicios servicios={recibo.servicios} />
    </>
  );
}
