"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { agregarContrato, editarContrato } from "../acciones";
import { ESTADO_INICIAL } from "../estadoAlta";
import {
  TASA_SUGERIDA,
  type ComoSeActualiza,
  type ModoFormulario,
  type ValoresContrato,
} from "../valores";
import { enviarSinReiniciar } from "@/app/componentes/enviarSinReiniciar";
import { pesos, fechaLegible } from "@/lib/formato";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  CAMPO,
  CAMPO_CON_ERROR,
  Campo,
  Seccion,
} from "@/app/componentes/ui";
import type { Local, Locatario, TipoMora } from "@/lib/dominio/tipos";
import { NOMBRE_TIPO } from "@/lib/dominio/propietarios";
import { CampoMonto } from "@/app/componentes/CampoMonto";
import { ComparacionRenovacion, type DatosRenovacion } from "./ComparacionRenovacion";
import { RefreshCw } from "lucide-react";

/*
  Formulario del contrato: alta, renovacion y edicion.

  Es un componente de cliente por dos motivos: los campos de actualizacion, de
  mora y de componente variable aparecen y desaparecen segun lo que se elija,
  y abajo hay un resumen en castellano de lo que se esta por guardar. Todo lo
  demas — validar y grabar — pasa en el servidor, en `acciones.ts`.

  Cada campo lleva una linea explicando para que sirve. El formulario es la
  primera pantalla que ve alguien que no conoce el negocio.
*/

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const NUEVO = "";

const PERIODICIDADES: [number, string][] = [
  [3, "3 meses (trimestral)"],
  [4, "4 meses (cuatrimestral)"],
  [6, "6 meses (semestral)"],
  [12, "12 meses (anual)"],
];

const COMO_SE_ACTUALIZA: [ComoSeActualiza, string][] = [
  ["ninguna", "No se actualiza"],
  ["fijo", "Un porcentaje fijo"],
  ["ipc", "Por IPC (INDEC)"],
  ["icl", "Por ICL (BCRA)"],
];

export function FormularioContrato({
  modo,
  locales,
  locatarios,
  nombrePropietario,
  inicial,
  periodo,
  renovacion,
  urlRenovar,
}: {
  modo: ModoFormulario;
  locales: Local[];
  locatarios: Locatario[];
  /** Para mostrar de quien es cada propiedad en el selector. */
  nombrePropietario: Record<string, string>;
  inicial: ValoresContrato;
  /** El mes que se venia mirando, para volver a el despues de guardar. */
  periodo?: string;
  /** Solo al renovar: el contrato que termina, para mostrarlo al lado del nuevo. */
  renovacion?: DatosRenovacion;
  /** Solo al editar un contrato que se puede renovar. */
  urlRenovar?: string;
}) {
  const editando = modo.tipo === "editar";
  const [estado, accion, enviando] = useActionState(
    editando ? editarContrato : agregarContrato,
    ESTADO_INICIAL,
  );
  const errores = estado.errores;

  /*
    Los campos son controlados. El componente no se desmonta entre envios, asi
    que lo cargado sobrevive a un rechazo de la validacion sin que el servidor
    tenga que devolverlo.
  */
  const [localId, setLocalId] = useState(inicial.localId);
  const [rubro, setRubro] = useState(inicial.rubro);
  const [locatarioId, setLocatarioId] = useState(inicial.locatarioId);
  const [razonSocial, setRazonSocial] = useState(inicial.razonSocial);
  const [cuit, setCuit] = useState(inicial.cuit);
  const [email, setEmail] = useState(inicial.email);
  const [telefono, setTelefono] = useState(inicial.telefono);
  const [fechaFin, setFechaFin] = useState(inicial.fechaFin);
  const [alquilerBase, setAlquilerBase] = useState(inicial.alquilerBase);
  const [actualizacion, setActualizacion] = useState(inicial.actualizacion);
  const [periodicidad, setPeriodicidad] = useState(inicial.periodicidad);
  const [porcentaje, setPorcentaje] = useState(inicial.porcentaje);
  const [mesAncla, setMesAncla] = useState(inicial.mesAncla);
  const [variable, setVariable] = useState(inicial.variable);
  const [pctFacturacion, setPctFacturacion] = useState(inicial.pctFacturacion);
  const [diaVencimiento, setDiaVencimiento] = useState(inicial.diaVencimiento);
  const [moraTipo, setMoraTipo] = useState(inicial.moraTipo);
  const [moraTasa, setMoraTasa] = useState(inicial.moraTasa);
  const [fechaInicio, setFechaInicio] = useState(inicial.fechaInicio);
  const [depositoMonto, setDepositoMonto] = useState(inicial.depositoMonto);
  const [depositoRecibidoEl, setDepositoRecibidoEl] = useState(inicial.depositoRecibidoEl);
  // Al editar, las fechas se corrigen solo si todavia no hay meses liquidados.
  const fechasLibres = modo.tipo === "editar" && !modo.fechasBloqueadas;
  const fechasFijas = modo.tipo === "editar" && modo.fechasBloqueadas;

  const seActualiza = actualizacion !== "ninguna";
  const local = locales.find((l) => l.id === localId);
  const nombreLocatario =
    locatarioId === NUEVO
      ? razonSocial
      : (locatarios.find((t) => t.id === locatarioId)?.razonSocial ?? "");
  // Un contrato viejo puede tener una periodicidad que no esta en la lista.
  const periodicidades = PERIODICIDADES.some(([n]) => String(n) === periodicidad)
    ? PERIODICIDADES
    : [...PERIODICIDADES, [Number(periodicidad), `${periodicidad} meses`] as [number, string]];

  const clase = (campo: string) => (errores[campo as never] ? CAMPO_CON_ERROR : CAMPO);

  function cambiarMora(tipo: TipoMora) {
    setMoraTipo(tipo);
    // Una tasa mensual no sirve como diaria: se propone la de cada tipo.
    setMoraTasa(TASA_SUGERIDA[tipo]);
  }

  return (
    <form onSubmit={enviarSinReiniciar(accion)} className="space-y-5">
      {renovacion && (
        <ComparacionRenovacion
          actual={renovacion}
          inquilinoNuevo={nombreLocatario}
          desde={fechaInicio}
          hasta={fechaFin}
          alquiler={alquilerBase}
        />
      )}
      {editando && urlRenovar && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
          <p>
            Estás <strong>corrigiendo</strong> el contrato vigente de {local?.codigo}. Los cambios
            rigen desde el próximo cierre. Si querés seguir con el mismo inquilino después del{" "}
            {fechaLegible(fechaFin)}, eso es renovar.
          </p>
          <Link href={urlRenovar} className={BOTON_SECUNDARIO}>
            <RefreshCw className="h-4 w-4" aria-hidden />
            Renovar en su lugar
          </Link>
        </div>
      )}
      {/* Viaja con el alta para volver al mes que se estaba mirando. */}
      {periodo && <input type="hidden" name="periodo" value={periodo} />}
      {modo.tipo === "editar" && (
        <input type="hidden" name="contratoId" value={modo.contratoId} />
      )}
      <Seccion
        numero={1}
        titulo="La propiedad y el inquilino"
        bajada="Qué se alquila y a quién."
      >
        {editando ? (
          <>
            <Campo
              etiqueta="Propiedad"
              error={errores.localId}
              ayuda="La propiedad no se cambia: alquilar otra es otro contrato."
            >
              <span className="block rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900">
                {local?.codigo} · {local ? NOMBRE_TIPO[local.tipo] : ""} ·{" "}
                {local ? (nombrePropietario[local.propietarioId] ?? "") : ""}
              </span>
            </Campo>
            <input type="hidden" name="locatarioId" value={locatarioId} />
            <p className="mt-5 text-xs text-slate-600">
              Los datos del inquilino son de la persona: si alquila otra propiedad, el
              cambio también se ve ahí.
            </p>
            <DatosInquilino
              errores={errores}
              clase={clase}
              razonSocial={[razonSocial, setRazonSocial]}
              cuit={[cuit, setCuit]}
              email={[email, setEmail]}
              telefono={[telefono, setTelefono]}
            />
          </>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Campo
                etiqueta="Propiedad"
                error={errores.localId}
                ayuda="Qué se alquila. Solo aparecen las propiedades libres el día en que arranca el contrato."
              >
                <select
                  name="localId"
                  value={localId}
                  onChange={(e) => setLocalId(e.target.value)}
                  className={`${clase("localId")} w-full`}
                >
                  <option value="">— Elegir propiedad —</option>
                  {locales.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.codigo} · {NOMBRE_TIPO[l.tipo]} · {nombrePropietario[l.propietarioId] ?? ""}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo
                etiqueta="Rubro o uso"
                error={errores.rubro}
                ayuda="A qué se va a dedicar: panadería, vivienda, oficina. Es lo que se ve en el listado de propiedades."
              >
                <input
                  name="rubro"
                  value={rubro}
                  onChange={(e) => setRubro(e.target.value)}
                  placeholder="Gastronomía"
                  className={`${clase("rubro")} w-full`}
                />
              </Campo>

              <Campo
                etiqueta="Inquilino"
                ayuda="Quién alquila. Si ya alquila otra propiedad elegilo de la lista; si es la primera vez, dejá «Cargar uno nuevo» y completá los datos de abajo."
              >
                <select
                  name="locatarioId"
                  value={locatarioId}
                  onChange={(e) => setLocatarioId(e.target.value)}
                  className={`${CAMPO} w-full`}
                >
                  <option value={NUEVO}>— Cargar uno nuevo —</option>
                  {locatarios.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.razonSocial}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>

            {locatarioId === NUEVO && (
              <DatosInquilino
                errores={errores}
                clase={clase}
                razonSocial={[razonSocial, setRazonSocial]}
                cuit={[cuit, setCuit]}
                email={[email, setEmail]}
                telefono={[telefono, setTelefono]}
              />
            )}
          </>
        )}
      </Seccion>

      <Seccion
        numero={2}
        titulo="Plazo y alquiler"
        bajada="Desde cuándo, hasta cuándo y por cuánto."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Campo
            etiqueta="Desde"
            error={errores.fechaInicio}
            ayuda={
              fechasFijas
                ? "Ya tiene meses liquidados. Para terminarlo antes está la baja; para seguir, renovar."
                : fechasLibres
                  ? "Todavía no tiene meses liquidados: la fecha se puede corregir."
                  : modo.tipo === "renovar"
                    ? "El día siguiente al fin del contrato que se renueva."
                    : "La elegiste en el paso anterior: las propiedades de arriba son las libres ese día. Si arranca a mitad de mes, ese primer mes se cobra prorrateado por días."
            }
          >
            {fechasLibres ? (
              <input
                name="fechaInicio"
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className={`${clase("fechaInicio")} w-full`}
              />
            ) : (
              <>
                <span className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                  <span className="font-medium text-slate-900">{fechaLegible(fechaInicio)}</span>
                  {modo.tipo === "alta" && (
                    <Link
                      href={periodo ? `/contratos/nuevo?periodo=${periodo}` : "/contratos/nuevo"}
                      className="text-xs font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900"
                    >
                      cambiar fecha
                    </Link>
                  )}
                </span>
                <input type="hidden" name="fechaInicio" value={fechaInicio} />
              </>
            )}
          </Campo>

          <Campo
            etiqueta="Hasta"
            error={errores.fechaFin}
            ayuda="Hasta cuándo rige. El último mes también se prorratea si termina a mitad."
          >
            {fechasFijas ? (
              <>
                <span className="block rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900">
                  {fechaLegible(fechaFin)}
                </span>
                <input type="hidden" name="fechaFin" value={fechaFin} />
              </>
            ) : (
              <input
                name="fechaFin"
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className={`${clase("fechaFin")} w-full`}
              />
            )}
          </Campo>

          <Campo
            etiqueta="Alquiler base"
            error={errores.alquilerBase}
            ayuda="Lo pactado al firmar, sin los gastos comunes. Los aumentos se calculan siempre sobre este número, nunca sobre el del mes pasado."
          >
            <CampoMonto
              name="alquilerBase"
              valor={alquilerBase}
              onCambio={setAlquilerBase}
              placeholder="250.000"
              className={`${clase("alquilerBase")} w-full text-right`}
            />
          </Campo>

          <Campo
            etiqueta="Día de vencimiento"
            error={errores.diaVencimiento}
            ayuda="Qué día de cada mes vence la liquidación. A partir del día siguiente empieza a correr la mora."
          >
            <input
              name="diaVencimiento"
              type="number"
              min="1"
              max="31"
              value={diaVencimiento}
              onChange={(e) => setDiaVencimiento(e.target.value)}
              className={`${clase("diaVencimiento")} w-full text-right`}
            />
          </Campo>
        </div>
      </Seccion>

      <Seccion
        numero={3}
        titulo="Actualización del alquiler"
        bajada="Cómo y cuándo sube el alquiler durante el contrato."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Campo
            etiqueta="Cómo se actualiza"
            error={errores.actualizacionTipo}
            ayuda="Con un porcentaje fijo sube siempre lo mismo. Con IPC o ICL sube lo que dio el índice: se cargan en Parámetros."
          >
            <select
              name="actualizacion"
              value={actualizacion}
              onChange={(e) => setActualizacion(e.target.value as ComoSeActualiza)}
              className={`${clase("actualizacionTipo")} w-full`}
            >
              {COMO_SE_ACTUALIZA.map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </Campo>

          {seActualiza && (
            <>
              <Campo
                etiqueta="Cada"
                error={errores.actualizacionPeriodicidadMeses}
                ayuda="Cada cuántos meses sube."
              >
                <select
                  name="actualizacionPeriodicidadMeses"
                  value={periodicidad}
                  onChange={(e) => setPeriodicidad(e.target.value)}
                  className={`${clase("actualizacionPeriodicidadMeses")} w-full`}
                >
                  {periodicidades.map(([n, texto]) => (
                    <option key={n} value={n}>
                      {texto}
                    </option>
                  ))}
                </select>
              </Campo>

              {actualizacion === "fijo" && (
                <Campo
                  etiqueta="Porcentaje de aumento"
                  error={errores.actualizacionPorcentaje}
                  ayuda="Cuánto sube cada vez. Se aplica compuesto: dos aumentos del 15% no dan 30%, dan 32,25%."
                >
                  <div className="flex items-center gap-2">
                    <input
                      name="actualizacionPorcentaje"
                      type="number"
                      step="0.01"
                      min="0"
                      value={porcentaje}
                      onChange={(e) => setPorcentaje(e.target.value)}
                      placeholder="15"
                      className={`${clase("actualizacionPorcentaje")} w-full text-right`}
                    />
                    <span className="text-sm text-slate-600">%</span>
                  </div>
                </Campo>
              )}

              <Campo
                etiqueta="Mes de referencia"
                error={errores.actualizacionMesAncla}
                ayuda="En qué meses sube: cada 6 meses desde enero es enero y julio. Viene el mes en que empieza el contrato; cambialo solo si se pactó otro."
              >
                <select
                  name="actualizacionMesAncla"
                  value={mesAncla}
                  onChange={(e) => setMesAncla(e.target.value)}
                  className={`${clase("actualizacionMesAncla")} w-full`}
                >
                  {MESES.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </Campo>
            </>
          )}
        </div>
      </Seccion>

      <Seccion
        numero={4}
        titulo="Mora"
        bajada="Qué se cobra cuando el inquilino paga tarde."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Campo
            etiqueta="Cómo se cobra"
            error={errores.moraTipo}
            ayuda="Mensual: un porcentaje sobre lo que quedó debiendo, en la liquidación siguiente. Por día: un punitorio por cada día de atraso desde el vencimiento."
          >
            <select
              name="moraTipo"
              value={moraTipo}
              onChange={(e) => cambiarMora(e.target.value as TipoMora)}
              className={`${clase("moraTipo")} w-full`}
            >
              <option value="mensual">Mensual sobre el saldo</option>
              <option value="diaria">Punitorio por día</option>
              <option value="ninguna">Sin mora</option>
            </select>
          </Campo>

          {moraTipo !== "ninguna" && (
            <Campo
              etiqueta={moraTipo === "diaria" ? "Tasa diaria" : "Tasa mensual"}
              error={errores.moraTasa}
              ayuda={
                moraTipo === "diaria"
                  ? "Cuánto se cobra por cada día de atraso sobre lo impago. 0,5 es medio por ciento por día."
                  : "Cuánto se cobra por mes sobre lo que quedó impago."
              }
            >
              <div className="flex items-center gap-2">
                <input
                  name="moraTasa"
                  type="number"
                  step="0.01"
                  min="0"
                  value={moraTasa}
                  onChange={(e) => setMoraTasa(e.target.value)}
                  className={`${clase("moraTasa")} w-full text-right`}
                />
                <span className="text-sm text-slate-600">%</span>
              </div>
            </Campo>
          )}
        </div>
      </Seccion>

      <Seccion
        numero={5}
        titulo="Componente variable"
        bajada="Opcional: un porcentaje de lo que vende el local, además del alquiler."
      >
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="tieneComponenteVariable"
            checked={variable}
            onChange={(e) => setVariable(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-slate-900"
          />
          <span className="text-sm">
            <span className="font-medium text-slate-900">
              Este contrato cobra también un porcentaje de la facturación
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
              Se usa sobre todo en gastronomía: el local paga un alquiler fijo más una
              parte de lo que vende. Cada mes tiene que declarar cuánto facturó.
            </span>
          </span>
        </label>

        {variable && (
          <div className="mt-5 sm:max-w-xs">
            <Campo
              etiqueta="Porcentaje de la facturación"
              error={errores.porcentajeFacturacion}
              ayuda="Qué parte de las ventas declaradas se suma al alquiler. Si el local no declara en un mes, ese renglón no se cobra y el cierre lo avisa."
            >
              <div className="flex items-center gap-2">
                <input
                  name="porcentajeFacturacion"
                  type="number"
                  step="0.01"
                  min="0"
                  value={pctFacturacion}
                  onChange={(e) => setPctFacturacion(e.target.value)}
                  placeholder="5"
                  className={`${clase("porcentajeFacturacion")} w-full text-right`}
                />
                <span className="text-sm text-slate-600">%</span>
              </div>
            </Campo>
          </div>
        )}
      </Seccion>

      <Seccion
        numero={6}
        titulo="Depósito en garantía"
        bajada="Opcional: lo que dejó el inquilino al firmar. Se le devuelve al irse, descontando lo que deba y los daños."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo
            etiqueta="Monto del depósito"
            error={errores.depositoMonto}
            ayuda="En pesos. Dejalo vacío si no hay depósito."
          >
            <CampoMonto
              name="depositoMonto"
              valor={depositoMonto}
              onCambio={setDepositoMonto}
              placeholder="300.000"
              className={`${clase("depositoMonto")} w-full text-right`}
            />
          </Campo>
          <Campo etiqueta="Se recibió el" ayuda="Por defecto, el día que empieza el contrato.">
            <input
              type="date"
              name="depositoRecibidoEl"
              value={depositoRecibidoEl}
              onChange={(e) => setDepositoRecibidoEl(e.target.value)}
              className={`${clase("depositoRecibidoEl")} w-full`}
            />
          </Campo>
        </div>
      </Seccion>

      <ResumenContrato
        codigoLocal={local?.codigo}
        descripcionLocal={rubro}
        nombreLocatario={nombreLocatario}
        fechaInicio={fechaInicio}
        fechaFin={fechaFin}
        alquilerBase={Number(alquilerBase)}
        actualizacion={actualizacion}
        periodicidad={Number(periodicidad)}
        porcentaje={Number(porcentaje)}
        mesAncla={Number(mesAncla)}
        variable={variable}
        pctFacturacion={Number(pctFacturacion)}
        diaVencimiento={Number(diaVencimiento)}
        moraTipo={moraTipo}
        moraTasa={Number(moraTasa)}
      />

      <div className="flex items-center gap-3">
        <button className={BOTON_PRIMARIO} disabled={enviando}>
          {enviando
            ? "Guardando…"
            : editando
              ? "Guardar cambios"
              : modo.tipo === "renovar"
                ? "Guardar renovación"
                : "Guardar contrato"}
        </button>
        <Link
          href={periodo ? `/contratos?periodo=${periodo}` : "/contratos"}
          className={BOTON_SECUNDARIO}
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}

/** Razon social, CUIT, mail y telefono. Se usa para un inquilino nuevo y al editar. */
function DatosInquilino({
  errores,
  clase,
  razonSocial,
  cuit,
  email,
  telefono,
}: {
  errores: Record<string, string | undefined>;
  clase: (campo: string) => string;
  razonSocial: [string, (v: string) => void];
  cuit: [string, (v: string) => void];
  email: [string, (v: string) => void];
  telefono: [string, (v: string) => void];
}) {
  return (
    <div className="mt-5 grid gap-5 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
      <Campo
        etiqueta="Razón social"
        error={errores.razonSocial}
        ayuda="El nombre legal con el que factura, tal cual figura en el contrato firmado."
      >
        <input
          name="razonSocial"
          value={razonSocial[0]}
          onChange={(e) => razonSocial[1](e.target.value)}
          placeholder="Ejemplo S.R.L."
          className={`${clase("razonSocial")} w-full`}
        />
      </Campo>

      <Campo
        etiqueta="CUIT"
        error={errores.cuit}
        ayuda="Los 11 dígitos que identifican a la empresa ante AFIP. Con guiones o sin ellos, da igual."
      >
        <input
          name="cuit"
          value={cuit[0]}
          onChange={(e) => cuit[1](e.target.value)}
          placeholder="30-71234567-8"
          className={`${clase("cuit")} w-full`}
        />
      </Campo>

      <Campo
        etiqueta="Email"
        error={errores.email}
        ayuda="A dónde se le manda la liquidación de cada mes."
      >
        <input
          name="email"
          type="text"
          value={email[0]}
          onChange={(e) => email[1](e.target.value)}
          placeholder="administracion@ejemplo.com"
          className={`${clase("email")} w-full`}
        />
      </Campo>

      <Campo etiqueta="Teléfono" ayuda="Contacto directo para reclamar un pago. Es opcional.">
        <input
          name="telefono"
          value={telefono[0]}
          onChange={(e) => telefono[1](e.target.value)}
          placeholder="11-4123-4567"
          className={`${CAMPO} w-full`}
        />
      </Campo>
    </div>
  );
}

/*
  El contrato contado en castellano, mientras se carga. No valida nada: solo
  traduce los campos a una frase, para que se entienda que se esta por guardar
  antes de guardarlo.
*/
function ResumenContrato({
  codigoLocal,
  descripcionLocal,
  nombreLocatario,
  fechaInicio,
  fechaFin,
  alquilerBase,
  actualizacion,
  periodicidad,
  porcentaje,
  mesAncla,
  variable,
  pctFacturacion,
  diaVencimiento,
  moraTipo,
  moraTasa,
}: {
  codigoLocal?: string;
  descripcionLocal?: string;
  nombreLocatario: string;
  fechaInicio: string;
  fechaFin: string;
  alquilerBase: number;
  actualizacion: ComoSeActualiza;
  periodicidad: number;
  porcentaje: number;
  mesAncla: number;
  variable: boolean;
  pctFacturacion: number;
  diaVencimiento: number;
  moraTipo: TipoMora;
  moraTasa: number;
}) {
  if (!codigoLocal || !(alquilerBase > 0)) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 px-5 py-6 text-center text-sm text-slate-600">
        Elegí una propiedad y cargá el alquiler: acá abajo vas a ver, en castellano, qué es
        lo que se va a guardar.
      </div>
    );
  }

  const cada = `cada ${periodicidad} ${periodicidad === 1 ? "mes" : "meses"} contando desde ${MESES[mesAncla - 1]}`;

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-5">
      <p className="text-xs font-semibold tracking-wide text-blue-800 uppercase">
        Así va a quedar
      </p>
      <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
        <li>
          <strong className="font-semibold text-slate-900">{codigoLocal}</strong>
          {descripcionLocal && ` (${descripcionLocal})`} alquilado a{" "}
          <strong className="font-semibold text-slate-900">
            {nombreLocatario || "…"}
          </strong>
          {fechaInicio && fechaFin && (
            <>
              , del {fechaLegible(fechaInicio)} al {fechaLegible(fechaFin)}
            </>
          )}
          .
        </li>
        <li>
          Arranca en{" "}
          <strong className="font-semibold text-slate-900">{pesos(alquilerBase)}</strong>{" "}
          por mes, con vencimiento el día {diaVencimiento || "…"}.
        </li>
        <li>
          {actualizacion === "ninguna" ? (
            "El alquiler queda fijo: no se actualiza en todo el contrato."
          ) : actualizacion === "fijo" ? (
            porcentaje > 0 ? (
              <>
                Sube {porcentaje}% {cada}: en el primer ajuste pasa a{" "}
                <strong className="font-semibold text-slate-900">
                  {pesos(Math.round(alquilerBase * (1 + porcentaje / 100) * 100) / 100)}
                </strong>
                .
              </>
            ) : (
              "Falta el porcentaje de aumento."
            )
          ) : (
            <>
              Se actualiza por {actualizacion === "ipc" ? "IPC" : "ICL"} {cada}, con el
              índice de dos meses antes de cada ajuste.
            </>
          )}
        </li>
        <li>
          {moraTipo === "ninguna"
            ? "No se cobra mora por atraso."
            : moraTipo === "diaria"
              ? `Si paga tarde, un punitorio del ${moraTasa || "…"}% por cada día de atraso.`
              : `Si queda debiendo, un ${moraTasa || "…"}% por mes sobre lo impago.`}
        </li>
        {variable && pctFacturacion > 0 && (
          <li>
            Además paga el {pctFacturacion}% de lo que facture cada mes, sobre lo que
            declare.
          </li>
        )}
        <li className="text-slate-600">
          Si la propiedad está en un grupo de gastos comunes, a eso se le suma
          la parte que le toca.
        </li>
      </ul>
    </div>
  );
}
