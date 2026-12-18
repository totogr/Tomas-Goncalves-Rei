import Link from "next/link";
import {
  traerContratos,
  traerIndices,
  traerLocales,
  traerLocatarios,
  traerPropietarios,
} from "@/lib/db/consultas";
import { borradorDeRenovacion } from "@/lib/dominio/borradores";
import {
  BOTON_SECUNDARIO,
  CAMPO,
  ETIQUETA,
  EncabezadoPagina,
  Panel,
  Vacio,
} from "@/app/componentes/ui";
import { libreEl, puedeRenovarse } from "@/lib/dominio/estadoContrato";
import { fechaLegible } from "@/lib/formato";
import { hoy } from "@/lib/reloj";
import { activoElDia } from "@/lib/dominio/bajas";
import { FormularioContrato } from "./Formulario";
import { valoresDeAlta, valoresDeBorrador } from "../valores";
import { FilePlus, RefreshCw } from "lucide-react";

export const dynamic = "force-dynamic";

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;

export default async function NuevoContratoPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; desde?: string; renovar?: string }>;
}) {
  const { periodo, desde: desdeCrudo, renovar } = await searchParams;
  // Una fecha mal formada se trata como si no hubiera venido: vuelve al paso 1.
  const desde = desdeCrudo && FECHA_ISO.test(desdeCrudo) ? desdeCrudo : null;

  const [locales, locatarios, contratos, propietarios] = await Promise.all([
    traerLocales(),
    traerLocatarios(),
    traerContratos(),
    traerPropietarios(),
  ]);

  /*
    Renovar: el alta prellenada con el contrato que sigue. No pasa por el paso
    de la fecha: empieza el dia siguiente al fin del que se renueva.
  */
  if (renovar) {
    const viejo = contratos.find((c) => c.id === renovar);
    const local = viejo && locales.find((l) => l.id === viejo.localId);
    const locatario = viejo && locatarios.find((t) => t.id === viejo.locatarioId);
    const volver = periodo ? `/contratos?periodo=${periodo}` : "/contratos";

    if (!viejo || !local || !locatario || !puedeRenovarse(viejo, contratos, hoy())) {
      return (
        <div className="space-y-6">
          <EncabezadoPagina titulo="Renovar contrato" icono={RefreshCw} />
          <Vacio>
            Este contrato no se puede renovar: ya terminó, tiene una baja cargada o la
            propiedad ya tiene el contrato que sigue.
            <br />
            <Link href={volver} className="mt-2 inline-block font-medium underline">
              Volver a contratos
            </Link>
          </Vacio>
        </div>
      );
    }

    const borrador = borradorDeRenovacion(viejo, local, locatario, await traerIndices());
    return (
      <div className="space-y-6">
        <EncabezadoPagina
          titulo="Renovar contrato"
          icono={RefreshCw}
          bajada={`Renovación del contrato de ${local.codigo} con ${locatario.razonSocial}, que vence el ${fechaLegible(viejo.fechaFin)}. Arranca con las mismas condiciones y el alquiler de su último mes: cambiá lo que se haya renegociado.`}
        />
        <FormularioContrato
          modo={{ tipo: "renovar" }}
          locales={[local]}
          locatarios={locatarios}
          nombrePropietario={Object.fromEntries(propietarios.map((p) => [p.id, p.nombre]))}
          inicial={valoresDeBorrador(borrador)}
          periodo={periodo}
          renovacion={{
            codigoLocal: local.codigo,
            inquilino: locatario.razonSocial,
            desde: viejo.fechaInicio,
            hasta: viejo.fechaFin,
            alquiler: borrador.alquilerBase,
          }}
        />
      </div>
    );
  }

  /*
    Primero la fecha, despues el local.

    "Libre" no es libre hoy sino libre el dia en que arranca el contrato nuevo:
    un local que se desocupa el 18 tiene que poder alquilarse desde el 19,
    aunque hoy siga ocupado. Si el contrato nuevo pisa uno que empieza mas
    adelante, lo frena `validarContrato` al guardar.
  */
  const disponibles = desde
    ? locales.filter((l) => activoElDia(l, desde) && libreEl(l.id, contratos, desde))
    : [];

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Nuevo contrato"
        icono={FilePlus}
        bajada="Cargá las condiciones pactadas. Con eso alcanza: el sistema liquida solo todos los meses, aplica los aumentos cuando corresponde y prorratea si el contrato arranca o termina a mitad de mes."
      />

      <Panel className="p-5">
        <form method="get" className="flex flex-wrap items-end gap-3">
          {periodo && <input type="hidden" name="periodo" value={periodo} />}
          <label className="text-sm">
            <span className={ETIQUETA}>¿Desde cuándo rige el contrato?</span>
            <input
              type="date"
              name="desde"
              required
              defaultValue={desde ?? hoy()}
              className={CAMPO}
            />
          </label>
          <button className={`${BOTON_SECUNDARIO} h-[38px]`}>Ver propiedades libres</button>
        </form>
        <p className="mt-2 text-xs text-slate-600">
          Se ofrecen las propiedades que están libres ese día, aunque hoy estén ocupadas.
        </p>
      </Panel>

      {desde &&
        (disponibles.length === 0 ? (
          <Vacio>
            No hay propiedades libres el {fechaLegible(desde)}. Probá con otra fecha.
            <br />
            <Link
              href={periodo ? `/contratos?periodo=${periodo}` : "/contratos"}
              className="mt-2 inline-block font-medium underline"
            >
              Volver a contratos
            </Link>
          </Vacio>
        ) : (
          <FormularioContrato
            key={desde}
            modo={{ tipo: "alta" }}
            locales={disponibles}
            locatarios={locatarios}
            nombrePropietario={Object.fromEntries(propietarios.map((p) => [p.id, p.nombre]))}
            inicial={valoresDeAlta(desde)}
            periodo={periodo}
          />
        ))}
    </div>
  );
}
