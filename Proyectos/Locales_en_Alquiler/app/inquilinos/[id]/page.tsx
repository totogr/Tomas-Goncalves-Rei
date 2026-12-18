import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Receipt } from "lucide-react";
import { traerFichaInquilino, traerFirmaMensajes, traerMensajesMandados } from "@/lib/db/consultas";
import { estadoContrato } from "@/lib/dominio/estadoContrato";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { fechaLegible, medioDePago, nombrePeriodo, numeroRecibo, pesos } from "@/lib/formato";
import {
  Badge,
  BOTON_CHICO,
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  CAMPO,
  ETIQUETA,
  EncabezadoPagina,
  Metrica,
  Panel,
  Th,
} from "@/app/componentes/ui";
import { FormularioCobro } from "@/app/cobranzas/FormularioCobro";
import { editarInquilino } from "../acciones";
import { CLAVE_MENSAJE, mensajeDeuda } from "@/lib/mensajes";
import { MandarMensaje } from "@/app/componentes/MandarMensaje";

export const dynamic = "force-dynamic";

const ESTADO = {
  por_empezar: { tono: "celeste", texto: "por empezar" },
  vigente: { tono: "verde", texto: "vigente" },
  dado_de_baja: { tono: "gris", texto: "dado de baja" },
  finalizado: { tono: "gris", texto: "finalizado" },
} as const;

export default async function InquilinoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const ficha = await traerFichaInquilino(id);
  if (!ficha) notFound();

  const hoy = hoyArgentina();
  const { locatario, contratos, locales, conSaldo, pagos } = ficha;
  const codigoDe = new Map(locales.map((l) => [l.id, l.codigo]));
  const deuda = conSaldo.reduce((s, l) => s + l.saldo, 0);
  const ultimo = pagos[0];
  const vencidas = conSaldo.filter((l) => l.vencida);
  const claveDeuda = CLAVE_MENSAJE.deuda(locatario.id);
  const [firma, mandados] = await Promise.all([traerFirmaMensajes(), traerMensajesMandados([claveDeuda])]);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={locatario.razonSocial}
        bajada={
          [locatario.cuit && `CUIT ${locatario.cuit}`, locatario.email, locatario.telefono]
            .filter(Boolean)
            .join(" · ") || "Inquilino"
        }
        acciones={
          <Link href="/inquilinos" className={BOTON_SECUNDARIO}>
            ← Inquilinos
          </Link>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">{error}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Metrica etiqueta="Debe en total" valor={pesos(deuda)} tono={deuda > 0 ? "peligro" : "positivo"} />
        <Metrica etiqueta="Meses con saldo" valor={String(conSaldo.length)} />
        <Metrica
          etiqueta="Último pago"
          valor={ultimo ? `${fechaLegible(ultimo.fecha)} · ${pesos(ultimo.monto)}` : "—"}
        />
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xs font-semibold tracking-widest text-slate-600 uppercase">Lo que debe</h2>
          {vencidas.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-600">Recordarle lo vencido:</span>
              <MandarMensaje
                clave={claveDeuda}
                mensaje={mensajeDeuda({
                  inquilino: locatario.razonSocial,
                  deudas: vencidas.map((l) => ({
                    periodo: l.periodo,
                    codigoLocal: l.codigoLocal,
                    fechaVencimiento: l.fechaVencimiento,
                    saldo: l.saldo,
                  })),
                  firma,
                })}
                telefono={locatario.telefono}
                email={locatario.email}
                ultimo={mandados.get(claveDeuda) ?? null}
              />
            </div>
          )}
        </div>
        {conSaldo.length === 0 ? (
          <Panel className="p-5 text-sm text-emerald-800">Está al día.</Panel>
        ) : (
          <Panel className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-300 bg-slate-100">
                <tr>
                  <Th>Mes</Th>
                  <Th>Propiedad</Th>
                  <Th>Vence</Th>
                  <Th alineado="derecha">Total</Th>
                  <Th alineado="derecha">Saldo</Th>
                  <Th>Registrar pago</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {conSaldo.map((l) => (
                  <tr key={l.id} className={l.vencida ? "bg-red-50/40" : undefined}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {nombrePeriodo(l.periodo)}
                      {l.vencida && (
                        <span className="ml-2">
                          <Badge tono="rojo">vencida</Badge>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{l.codigoLocal}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{fechaLegible(l.fechaVencimiento)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700">{pesos(l.total)}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-amber-700">{pesos(l.saldo)}</td>
                    <td className="px-4 py-3">
                      <FormularioCobro liquidacionId={l.id} saldo={l.saldo} hoy={hoy} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-widest text-slate-600 uppercase">Sus contratos</h2>
        <Panel className="divide-y divide-slate-200">
          {contratos.length === 0 ? (
            <p className="px-5 py-4 text-sm text-slate-600">No tiene contratos cargados.</p>
          ) : (
            [...contratos]
              .sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio))
              .map((c) => {
                const estado = ESTADO[estadoContrato(c, hoy)];
                const codigo = codigoDe.get(c.localId) ?? "?";
                return (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span>
                      <Link href={`/propiedades/${codigo}`} className="font-semibold text-slate-900 hover:underline">
                        {codigo}
                      </Link>
                      <span className="ml-2 text-slate-600">
                        del {fechaLegible(c.fechaInicio)} al {fechaLegible(c.fechaFin)} · base {pesos(c.alquilerBase)}
                      </span>
                    </span>
                    <Badge tono={estado.tono}>{estado.texto}</Badge>
                  </div>
                );
              })
          )}
        </Panel>
      </section>

      {pagos.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold tracking-widest text-slate-600 uppercase">Sus pagos</h2>
          <Panel className="divide-y divide-slate-200">
            {pagos.slice(0, 12).map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="text-slate-700">
                  {fechaLegible(p.fecha)} · {p.codigoLocal} · {nombrePeriodo(p.periodo)} ·{" "}
                  {medioDePago(p.medio)}
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-medium tabular-nums text-slate-900">{pesos(p.monto)}</span>
                  <Link href={`/cobranzas/recibo/${p.id}`} className={BOTON_CHICO}>
                    <Receipt className="h-3.5 w-3.5" aria-hidden />
                    Recibo {numeroRecibo(p.numero)}
                  </Link>
                </span>
              </div>
            ))}
          </Panel>
        </section>
      )}

      <Panel className="p-5">
        <details className="group">
          <summary className={`${BOTON_CHICO} cursor-pointer list-none`}>
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            Editar datos
          </summary>
          <form action={editarInquilino} className="mt-4 grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="locatarioId" value={locatario.id} />
            <label className="text-sm">
              <span className={ETIQUETA}>Nombre o razón social</span>
              <input name="razonSocial" required defaultValue={locatario.razonSocial} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>CUIT</span>
              <input name="cuit" defaultValue={locatario.cuit} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Email</span>
              <input name="email" type="email" defaultValue={locatario.email} className={`${CAMPO} w-full`} />
            </label>
            <label className="text-sm">
              <span className={ETIQUETA}>Teléfono</span>
              <input name="telefono" defaultValue={locatario.telefono} className={`${CAMPO} w-full`} />
            </label>
            <div className="sm:col-span-2">
              <button className={BOTON_PRIMARIO}>Guardar cambios</button>
            </div>
          </form>
        </details>
      </Panel>
    </div>
  );
}
