import { notFound } from "next/navigation";
import { activoElDia } from "@/lib/dominio/bajas";
import { hoy } from "@/lib/reloj";
import { traerGrupos, traerLocales, traerPropietario } from "@/lib/db/consultas";
import { EncabezadoPagina } from "@/app/componentes/ui";
import { FormularioGrupo } from "../FormularioGrupo";

export const dynamic = "force-dynamic";

export default async function NuevoGrupoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const propietario = await traerPropietario(id);
  if (!propietario) notFound();

  const [locales, grupos] = await Promise.all([traerLocales(), traerGrupos()]);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Nuevo grupo de gastos"
        bajada={`Propiedades de ${propietario.nombre} que comparten gastos comunes.`}
      />
      <FormularioGrupo
        propietarioId={id}
        grupo={null}
        propiedades={locales.filter((l) => l.propietarioId === id && activoElDia(l, hoy()))}
        nombreDeGrupo={Object.fromEntries(grupos.map((g) => [g.id, g.nombre]))}
      />
    </div>
  );
}
