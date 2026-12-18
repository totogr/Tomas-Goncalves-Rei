import "server-only";
import {
  traerAnterioresSinRendir,
  traerArreglosDelMes,
  traerEntradaCierre,
  traerLiquidaciones,
  traerPropietarios,
  traerRendicionesPagadas,
  traerRetenidos,
} from "@/lib/db/consultas";
import { activoEn } from "@/lib/dominio/bajas";
import { calcularCierre } from "@/lib/dominio/cierre";
import { calcularRendiciones } from "@/lib/dominio/rendicion";
import type { Periodo } from "@/lib/dominio/tipos";

/*
  Todo lo que necesitan la pantalla, las acciones y el PDF de la rendicion de
  un mes. Las acciones lo usan para volver a calcular en el servidor: no
  confian en los numeros que vienen en el formulario.
*/
export async function datosDeRendiciones(periodo: Periodo) {
  const [entrada, liquidaciones, propietarios, anteriores, pagadas, arreglosDelMes, retenidos] = await Promise.all([
    traerEntradaCierre(periodo),
    traerLiquidaciones(periodo),
    traerPropietarios(),
    traerAnterioresSinRendir(periodo),
    traerRendicionesPagadas(),
    traerArreglosDelMes(periodo),
    traerRetenidos(periodo),
  ]);
  const { gastosVacantesPorGrupo } = calcularCierre(entrada);
  const rendiciones = calcularRendiciones({
    periodo,
    propietarios: propietarios.filter((p) => activoEn(p, periodo)),
    locales: entrada.locales,
    grupos: entrada.grupos,
    liquidaciones,
    gastosPorGrupo: entrada.gastosPorGrupo,
    gastosVacantesPorGrupo,
    parametros: entrada.parametros,
    anteriores,
    pagadas,
    arreglos: arreglosDelMes
      .filter((a) => a.pagadoPor === "administracion")
      .map((a) => ({
        localId: a.localId,
        codigoLocal: entrada.locales.find((l) => l.id === a.localId)?.codigo ?? "?",
        descripcion: a.descripcion,
        monto: a.monto,
      })),
    retenidos,
  });
  return {
    rendiciones,
    pagadas: pagadas.filter((r) => r.periodo === periodo),
    todasLasPagadas: pagadas,
    propietarios,
    entrada,
    liquidaciones,
    cerrado: liquidaciones.length > 0,
  };
}
