import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/*
  Piezas visuales compartidas por todas las pantallas.
  Estan aca para que todas se vean igual: si cambia el estilo de un boton o de
  una tabla, cambia en un solo lugar.
*/

/** Clases de los controles, para no repetirlas en cada formulario. */
export const BOTON_PRIMARIO =
  "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold " +
  "text-white shadow-sm transition hover:bg-blue-700 active:scale-[.98] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

export const BOTON_SECUNDARIO =
  "inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 " +
  "text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-400 " +
  "hover:bg-slate-50 active:scale-[.98] focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-blue-600";

/** Boton chico, para acciones dentro de una fila o de una tarjeta. */
export const BOTON_CHICO =
  "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 " +
  "text-xs font-medium text-slate-800 shadow-sm transition hover:border-slate-400 " +
  "hover:bg-slate-50 active:scale-[.98] focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-blue-600";

/** Para acciones que sacan algo de circulacion: dar de baja, borrar. */
export const BOTON_CHICO_ALERTA =
  "inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 " +
  "text-xs font-medium text-amber-900 shadow-sm transition hover:bg-amber-100 " +
  "active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-amber-600";

/*
  Filas que se tocan enteras: el link principal de la fila (LINK_DE_FILA) se
  estira con un ::after y la cubre. Sin JavaScript, y con teclado sigue siendo
  un link. Otro boton dentro de la fila tiene que llevar `relative z-10` para
  quedar arriba. Solo en tablas de consulta: en Contratos y Cobranzas, con
  botones y campos en la fila, un clic que se escapa a otra pantalla molesta.
*/
export const FILA_CON_LINK =
  "relative cursor-pointer transition hover:bg-blue-50/70 " +
  "has-[:focus-visible]:bg-blue-50 has-[:focus-visible]:outline-2 " +
  "has-[:focus-visible]:outline-blue-500";

export const LINK_DE_FILA =
  "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none";

export const CAMPO =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 " +
  "shadow-sm transition focus:border-blue-500 focus:outline-2 " +
  "focus:outline-offset-0 focus:outline-blue-200";

export const ETIQUETA = "mb-1.5 block text-xs font-semibold text-slate-700";

export function EncabezadoPagina({
  titulo,
  bajada,
  acciones,
  icono: Icono,
}: {
  titulo: string;
  bajada?: ReactNode;
  acciones?: ReactNode;
  /** Para distinguir pantallas parecidas (renovar y editar un contrato). */
  icono?: LucideIcon;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-300 pb-5">
      <div>
        <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          {Icono && <Icono className="h-7 w-7 shrink-0 text-blue-600" aria-hidden />}
          {titulo}
        </h1>
        {bajada && <p className="mt-1.5 text-sm text-slate-600">{bajada}</p>}
      </div>
      {acciones}
    </header>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-slate-300 bg-white shadow-sm ${className}`}>
      {children}
    </div>
  );
}

type TonoMetrica = "neutro" | "positivo" | "alerta" | "acento" | "peligro";

/* Bloques de color lleno: los totales se leen de un vistazo. */
const TONO_METRICA: Record<TonoMetrica, string> = {
  neutro: "bg-slate-800",
  positivo: "bg-emerald-600",
  alerta: "bg-amber-600",
  acento: "bg-blue-600",
  peligro: "bg-rose-600",
};

export function Metrica({
  etiqueta,
  valor,
  nota,
  tono = "neutro",
}: {
  etiqueta: string;
  valor: string;
  nota?: string;
  tono?: TonoMetrica;
}) {
  return (
    <div
      className={`rounded-xl p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${TONO_METRICA[tono]}`}
    >
      <p className="text-xs font-semibold tracking-wide text-white/80 uppercase">{etiqueta}</p>
      <p className="mt-1.5 text-xl font-bold tabular-nums">{valor}</p>
      {nota && <p className="mt-0.5 text-xs text-white/80">{nota}</p>}
    </div>
  );
}

type TonoBadge = "verde" | "ambar" | "gris" | "rojo" | "celeste" | "indigo";

const TONO_BADGE: Record<TonoBadge, string> = {
  verde: "bg-emerald-100 text-emerald-800 ring-emerald-600/30",
  ambar: "bg-amber-100 text-amber-900 ring-amber-600/30",
  gris: "bg-slate-100 text-slate-700 ring-slate-500/30",
  rojo: "bg-rose-100 text-rose-800 ring-rose-600/30",
  celeste: "bg-sky-100 text-sky-800 ring-sky-600/30",
  indigo: "bg-blue-100 text-blue-800 ring-blue-600/30",
};

export function Badge({
  tono = "gris",
  children,
}: {
  tono?: TonoBadge;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONO_BADGE[tono]}`}
    >
      {children}
    </span>
  );
}

/** Cabecera de tabla, con el mismo tratamiento en todas las pantallas. */
export function Th({
  children,
  alineado = "izquierda",
}: {
  children?: ReactNode;
  alineado?: "izquierda" | "derecha";
}) {
  return (
    <th
      className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
        alineado === "derecha" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}

/**
 * Un bloque de una lista agrupada por propietario: su nombre arriba, con un
 * resumen a la derecha, y la tabla adentro.
 */
export function BloquePropietario({
  nombre,
  resumen,
  children,
}: {
  nombre: string;
  resumen?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200 bg-blue-50 px-4 py-2.5">
        <h2 className="text-sm font-bold text-blue-950">{nombre}</h2>
        {resumen && <span className="text-xs font-medium text-blue-900">{resumen}</span>}
      </header>
      <div className="overflow-x-auto">{children}</div>
    </section>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-600">
      {children}
    </div>
  );
}

/** Campo con borde rojo, para cuando la validacion lo rechazo. */
export const CAMPO_CON_ERROR =
  "rounded-lg border border-rose-400 bg-rose-50/40 px-3 py-2 text-sm text-slate-900 " +
  "shadow-sm transition focus:border-rose-500 focus:outline-2 " +
  "focus:outline-offset-0 focus:outline-rose-200";

/*
  Campo de formulario con su explicacion debajo.

  La ayuda queda SIEMPRE visible, tambien cuando hay error: el que se equivoca
  cargando un contrato es justamente el que necesita leer para que servia el
  campo. El error se agrega abajo, no reemplaza a la explicacion.
*/
export function Campo({
  etiqueta,
  ayuda,
  error,
  children,
  className = "",
}: {
  etiqueta: string;
  ayuda: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block">
        <span className={ETIQUETA}>{etiqueta}</span>
        {children}
      </label>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{ayuda}</p>
      {error && (
        <p className="mt-1 flex gap-1.5 text-xs font-medium text-rose-700">
          <span aria-hidden>⚠</span>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

/** Bloque de campos relacionados, con titulo y una linea de contexto. */
export function Seccion({
  numero,
  titulo,
  bajada,
  children,
}: {
  numero: number;
  titulo: string;
  bajada: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-300 bg-white p-5 shadow-sm">
      <div className="flex items-baseline gap-2.5 border-b border-slate-200 pb-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
          {numero}
        </span>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{titulo}</h2>
          <p className="mt-0.5 text-xs text-slate-600">{bajada}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
