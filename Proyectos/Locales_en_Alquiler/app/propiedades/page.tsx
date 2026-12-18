import Link from "next/link";
import { periodoDeLaPantalla } from "@/lib/periodo";
import { activoEn } from "@/lib/dominio/bajas";
import { agruparPorPropietario, soloDe } from "@/lib/dominio/agrupar";
import { filtroPropietario } from "@/lib/filtro";
import { SelectorPeriodo } from "@/app/componentes/SelectorPeriodo";
import {
  traerContratos,
  traerIndices,
  traerLocales,
  traerLocatarios,
  traerPropietarios,
} from "@/lib/db/consultas";
import { NOMBRE_TIPO } from "@/lib/dominio/propietarios";
import { pesos, porcentaje, nombrePeriodo, fechaLegible } from "@/lib/formato";
import { ocupacionDelPeriodo } from "@/lib/dominio/ocupacion";
import { diasVigentesEnPeriodo } from "@/lib/dominio/prorrateo";
import { diasDelPeriodo, periodoDeFecha } from "@/lib/dominio/periodos";
import { alquilerVigente } from "@/lib/dominio/actualizacion";
import {
  Badge,
  BloquePropietario,
  BOTON_PRIMARIO,
  EncabezadoPagina,
  Metrica,
  Panel,
  Th,
  Vacio,
  FILA_CON_LINK,
  LINK_DE_FILA,
} from "@/app/componentes/ui";

export const dynamic = "force-dynamic";

export default async function PropiedadesPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  const { periodo: periodoPedido } = await searchParams;
  const periodo = await periodoDeLaPantalla(periodoPedido);

  const [todosLocales, todosContratos, locatarios, propietarios, indices] = await Promise.all([
    traerLocales(),
    traerContratos(),
    traerLocatarios(),
    traerPropietarios(),
    traerIndices(),
  ]);

  // Con un propietario elegido en el menu, todo (tambien las metricas) es suyo.
  const filtro = await filtroPropietario(propietarios);
  const locales = soloDe(todosLocales.filter((l) => activoEn(l, periodo)), (l) => l.propietarioId, filtro);
  const visibles = new Set(locales.map((l) => l.id));
  const contratos = todosContratos.filter((c) => visibles.has(c.localId));

  const locatarioPorId = new Map(locatarios.map((t) => [t.id, t]));

  /*
    Los contratos del periodo, no los vigentes hoy.

    Un local con un contrato que termino el 18 estuvo ocupado 18 dias de ese
    mes: en el listado tiene que aparecer con su locatario y su alquiler, aunque
    a la fecha de hoy ya este vacante.
  */
  const delPeriodo = contratos.filter((c) => diasVigentesEnPeriodo(c, periodo) > 0);

  /*
    Un local puede tener dos contratos en el mismo mes: el que se va el 18 y el
    que entra el 19. La fila muestra el que ocupo mas dias, que es el criterio
    con el que lo nombraria cualquiera al hablar de "el local de ese mes".
    Sin esto la fila mostraria el ultimo que devuelve la base, que es azaroso.
  */
  const contratoPorLocal = new Map<string, (typeof delPeriodo)[number]>();
  for (const c of delPeriodo) {
    const actual = contratoPorLocal.get(c.localId);
    const gana =
      !actual ||
      diasVigentesEnPeriodo(c, periodo) > diasVigentesEnPeriodo(actual, periodo);
    if (gana) contratoPorLocal.set(c.localId, c);
  }

  const ocupacion = ocupacionDelPeriodo(locales, contratos, periodo);
  const delMes = diasDelPeriodo(periodo);

  const ocupadosEnElMes = contratoPorLocal.size;
  const vacantes = locales.length - ocupadosEnElMes;
  const bloques = agruparPorPropietario(locales, (l) => l.propietarioId, propietarios);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Propiedades"
        bajada={
          <>
            Ocupación de las propiedades en{" "}
            <strong className="font-semibold text-slate-700">
              {nombrePeriodo(periodo)}
            </strong>
            . Las vacías no generan alquiler; si están en un grupo de gastos, su parte la paga el dueño.
          </>
        }
        acciones={<SelectorPeriodo periodo={periodo} />}
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <Metrica etiqueta="Propiedades" valor={String(locales.length)} />
        <Metrica
          etiqueta="Con contrato en el mes"
          valor={String(ocupadosEnElMes)}
          tono="positivo"
        />
        <Metrica
          etiqueta="Sin contrato"
          valor={String(vacantes)}
          tono={vacantes > 0 ? "alerta" : "neutro"}
        />
        {/*
          Medida en dias, no en locales. Es la unica forma de que un alta o una
          baja a mitad de mes se vean: con un local que se fue el 18, cuatro de
          cinco ocupados deja de ser 80%.
        */}
        <Metrica
          etiqueta="Ocupación del mes"
          valor={porcentaje(ocupacion.proporcion)}
          tono="acento"
          nota={`${ocupacion.diasOcupados} de ${ocupacion.diasDisponibles} días-propiedad`}
        />
      </div>

      {bloques.length === 0 && <Vacio>No hay propiedades para mostrar.</Vacio>}

      {bloques.map((b) => (
        <BloquePropietario
          key={b.propietario.id}
          nombre={b.propietario.nombre}
          resumen={`${b.items.length} ${b.items.length === 1 ? "propiedad" : "propiedades"} · ${
            b.items.filter((l) => contratoPorLocal.has(l.id)).length
          } con contrato en el mes`}
        >
          <table className="w-full text-sm">
            <thead className="border-b border-slate-300 bg-slate-100">
              <tr>
                <Th>Propiedad</Th>
                <Th>Inquilino</Th>
                <Th>Ocupación en el mes</Th>
                <Th alineado="derecha">Superficie</Th>
                <Th alineado="derecha">Coef. gastos</Th>
                <Th alineado="derecha">Alquiler</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {b.items.map((local) => {
                const contrato = contratoPorLocal.get(local.id);
                const locatario = contrato
                  ? locatarioPorId.get(contrato.locatarioId)
                  : undefined;

                const dias = contrato ? diasVigentesEnPeriodo(contrato, periodo) : 0;
                const parcial = dias > 0 && dias < delMes;
                const entra = contrato && periodoDeFecha(contrato.fechaInicio) === periodo;
                const sale = contrato && periodoDeFecha(contrato.fechaFin) === periodo;

                return (
                  <tr
                    key={local.id}
                    className={`${FILA_CON_LINK} ${
                      !contrato ? "bg-amber-50/60" : parcial ? "bg-sky-50/50" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5 align-top font-semibold text-slate-900">
                      {local.codigo}
                      <span className="mt-0.5 block text-[11px] font-normal text-slate-600">
                        {NOMBRE_TIPO[local.tipo]} · {local.descripcion}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-top text-slate-600">
                      {locatario?.razonSocial ?? (
                        <span className="text-slate-600">sin inquilino</span>
                      )}
                    </td>

                    {/*
                      La columna que contesta la pregunta del enunciado: cuantos
                      dias estuvo alquilado este local en este mes, y por que.
                    */}
                    <td className="px-4 py-3.5 align-top">
                      {!contrato ? (
                        <Badge tono="ambar">vacía todo el mes</Badge>
                      ) : parcial ? (
                        <>
                          <Badge tono="celeste">
                            {dias} de {delMes} días
                          </Badge>
                          <span className="mt-1 block text-[11px] font-medium whitespace-nowrap text-sky-800">
                            {entra ? `entra el ${fechaLegible(contrato.fechaInicio)}` : ""}
                            {entra && sale ? " · " : ""}
                            {sale ? `sale el ${fechaLegible(contrato.fechaFin)}` : ""}
                          </span>
                          <span className="mt-0.5 block text-[11px] whitespace-nowrap text-slate-600">
                            alquiler y gastos prorrateados
                          </span>
                        </>
                      ) : (
                        <Badge tono="verde">mes completo</Badge>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top text-right text-slate-600">
                      {local.superficieM2} m²
                    </td>
                    <td className="px-4 py-3.5 align-top text-right text-slate-600">
                      {local.grupoId ? (
                        porcentaje(local.coeficienteGastos)
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top text-right font-medium text-slate-900">
                      {contrato ? (
                        <>
                          {/*
                            Informativo: si falta el indice muestra la base. El aviso
                            esta en Contratos y en el cierre.
                          */}
                          {pesos(alquilerVigente(contrato, periodo, indices).monto ?? contrato.alquilerBase)}
                          {parcial && (
                            <span className="mt-0.5 block text-[11px] font-normal text-slate-600">
                              se liquida {porcentaje(dias / delMes)}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                      <Link
                        href={`/propiedades/${local.codigo}`}
                        className={`${LINK_DE_FILA} text-sm font-medium text-blue-700`}
                      >
                        Ver ficha →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </BloquePropietario>
      ))}

      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="text-sm text-slate-600">
          Las condiciones de cada contrato definen lo que se factura este mes.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/contratos?periodo=${periodo}`} className={BOTON_PRIMARIO}>
            Ver los contratos →
          </Link>
        </div>
      </Panel>
    </div>
  );
}
