import Link from "next/link";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  CAMPO,
  ETIQUETA,
  EncabezadoPagina,
  Panel,
} from "@/app/componentes/ui";
import { darDeAltaPropietario } from "../acciones";

export default async function NuevoPropietarioPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Nuevo propietario"
        bajada="El dueño de una o varias propiedades. Después de guardarlo, le cargás sus propiedades."
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      <Panel className="p-5">
        <form action={darDeAltaPropietario} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            <span className={ETIQUETA}>Nombre o razón social</span>
            <input name="nombre" required className={`${CAMPO} w-full`} />
          </label>
          <label className="text-sm">
            <span className={ETIQUETA}>CUIT</span>
            <input name="cuit" className={`${CAMPO} w-full`} />
          </label>
          <label className="text-sm">
            <span className={ETIQUETA}>Comisión del administrador (%)</span>
            <input
              name="comision"
              required
              inputMode="decimal"
              placeholder="5"
              className={`${CAMPO} w-full`}
            />
          </label>
          <label className="text-sm">
            <span className={ETIQUETA}>Email</span>
            <input name="email" type="email" className={`${CAMPO} w-full`} />
          </label>
          <label className="text-sm">
            <span className={ETIQUETA}>Teléfono</span>
            <input name="telefono" className={`${CAMPO} w-full`} />
          </label>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button className={BOTON_PRIMARIO}>Guardar propietario</button>
            <Link href="/" className={BOTON_SECUNDARIO}>
              Cancelar
            </Link>
          </div>
        </form>
      </Panel>
    </div>
  );
}
