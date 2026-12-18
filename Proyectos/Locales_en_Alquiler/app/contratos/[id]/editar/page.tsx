import Link from "next/link";
import { notFound } from "next/navigation";
import {
  contratoTieneLiquidaciones,
  traerContrato,
  traerLocales,
  traerLocatarios,
  traerPropietarios,
  traerContratos,
} from "@/lib/db/consultas";
import { borradorDeContrato } from "@/lib/dominio/borradores";
import { yaTermino, puedeRenovarse } from "@/lib/dominio/estadoContrato";
import { hoy } from "@/lib/reloj";
import { EncabezadoPagina, Vacio } from "@/app/componentes/ui";
import { FormularioContrato } from "../../nuevo/Formulario";
import { valoresDeBorrador } from "../../valores";
import { Pencil } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditarContratoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ periodo?: string }>;
}) {
  const { id } = await params;
  const { periodo } = await searchParams;

  const contrato = await traerContrato(id);
  if (!contrato) notFound();

  const [locales, locatarios, propietarios, conLiquidaciones, contratos] = await Promise.all([
    traerLocales(),
    traerLocatarios(),
    traerPropietarios(),
    contratoTieneLiquidaciones(contrato.id),
    traerContratos(),
  ]);
  const local = locales.find((l) => l.id === contrato.localId);
  const locatario = locatarios.find((t) => t.id === contrato.locatarioId);
  if (!local || !locatario) notFound();

  const volver = periodo ? `/contratos?periodo=${periodo}` : "/contratos";

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={`Editar el contrato de ${local.codigo}`}
        icono={Pencil}
        bajada="Para corregir lo que se cargó mal. Lo ya liquidado no cambia: el cambio rige desde el próximo cierre. Si se vuelve a cerrar un mes ya cerrado, se recalcula con estos datos."
      />
      {yaTermino(contrato, hoy()) ? (
        <Vacio>
          Este contrato ya terminó: su historia ya está liquidada y no se edita.
          <br />
          <Link href={volver} className="mt-2 inline-block font-medium underline">
            Volver a contratos
          </Link>
        </Vacio>
      ) : (
        <FormularioContrato
          modo={{ tipo: "editar", contratoId: contrato.id, fechasBloqueadas: conLiquidaciones }}
          locales={[local]}
          locatarios={[locatario]}
          nombrePropietario={Object.fromEntries(propietarios.map((p) => [p.id, p.nombre]))}
          inicial={valoresDeBorrador(borradorDeContrato(contrato, local, locatario))}
          periodo={periodo}
          urlRenovar={
            puedeRenovarse(contrato, contratos, hoy())
              ? `/contratos/nuevo?renovar=${contrato.id}${periodo ? `&periodo=${periodo}` : ""}`
              : undefined
          }
        />
      )}
    </div>
  );
}
