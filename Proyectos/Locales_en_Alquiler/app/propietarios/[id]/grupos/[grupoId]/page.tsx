import { notFound } from "next/navigation";
import { activoElDia } from "@/lib/dominio/bajas";
import { hoy } from "@/lib/reloj";
import { traerGrupos, traerLocales, traerPropietario } from "@/lib/db/consultas";
import { EncabezadoPagina } from "@/app/componentes/ui";
import { FormularioGrupo } from "../FormularioGrupo";

export const dynamic = "force-dynamic";

export default async function EditarGrupoPage({
  params,
}: {
  params: Promise<{ id: string; grupoId: string }>;
}) {
  const { id, grupoId } = await params;
  const propietario = await traerPropietario(id);
  if (!propietario) notFound();

  const [locales, grupos] = await Promise.all([traerLocales(), traerGrupos()]);
  const grupo = grupos.find((g) => g.id === grupoId && g.propietarioId === id);
  if (!grupo) notFound();

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={grupo.nombre}
        bajada={`Grupo de gastos de ${propietario.nombre}.`}
      />
      <FormularioGrupo
        propietarioId={id}
        grupo={grupo}
        propiedades={locales.filter((l) => l.propietarioId === id && activoElDia(l, hoy()))}
        nombreDeGrupo={Object.fromEntries(grupos.map((g) => [g.id, g.nombre]))}
      />
    </div>
  );
}
