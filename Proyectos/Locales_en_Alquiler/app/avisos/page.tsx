import {
  traerAlertasResueltas,
  traerContratos,
  traerContratosConSalida,
  traerDeudas,
  traerFacturacion,
  traerFirmaMensajes,
  traerIndices,
  traerLocales,
  traerLocatarios,
  traerMensajesMandados,
  traerPagosServicios,
  traerPropietarios,
  traerServicios,
  traerVencimientos,
} from "@/lib/db/consultas";
import { detectarAlertas, mesAnterior } from "@/lib/dominio/alertas";
import { serviciosAdeudados } from "@/lib/dominio/servicios";
import { hoy as hoyArgentina } from "@/lib/reloj";
import { soloDe } from "@/lib/dominio/agrupar";
import { filtroPropietario } from "@/lib/filtro";
import { Avisos } from "@/app/componentes/Avisos";
import { EncabezadoPagina } from "@/app/componentes/ui";
import { enviosDeAvisos } from "@/lib/mensajesDeAvisos";

export const dynamic = "force-dynamic";

export default async function AvisosPage() {
  const hoy = hoyArgentina();
  const [
    locales, contratos, deudas, declarada, resueltasGuardadas, indices,
    servicios, pagosServicios, vencimientos, propietarios, locatarios, firma, conSalida,
  ] = await Promise.all([
    traerLocales(),
    traerContratos(),
    traerDeudas(),
    traerFacturacion(mesAnterior(hoy)),
    traerAlertasResueltas(),
    traerIndices(),
    traerServicios(),
    traerPagosServicios(),
    traerVencimientos(),
    traerPropietarios(),
    traerLocatarios(),
    traerFirmaMensajes(),
    traerContratosConSalida(),
  ]);

  const todasLasAlertas = detectarAlertas({
    hoy,
    locales,
    contratos,
    deudas,
    facturacionDeclarada: new Set(declarada.keys()),
    indices,
    serviciosAdeudados: serviciosAdeudados(servicios, pagosServicios, vencimientos, hoy),
    contratosConSalida: conSalida,
  });

  // Con un propietario elegido en el menu, solo los avisos de sus propiedades.
  const filtro = await filtroPropietario(propietarios);
  const codigos = new Set(soloDe(locales, (l) => l.propietarioId, filtro).map((l) => l.codigo));
  const alertas = todasLasAlertas.filter((a) => codigos.has(a.codigoLocal));
  // Una resuelta cuyo problema ya no existe no se muestra en ningun lado.
  const pendientes = alertas.filter((a) => !resueltasGuardadas.has(a.clave));
  const resueltas = alertas.flatMap((a) => {
    const resuelta = resueltasGuardadas.get(a.clave);
    return resuelta ? [{ alerta: a, resuelta }] : [];
  });
  // Solo los pendientes llevan botones: lo resuelto ya no hace falta mandarlo.
  const envios = enviosDeAvisos({ alertas: pendientes, contratos, locatarios, locales, deudas, hoy, firma });
  const mandados = await traerMensajesMandados([...envios.values()].map((e) => e.clave));

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Avisos"
        bajada={
          pendientes.length > 0
            ? `Tenés ${pendientes.length} aviso${pendientes.length === 1 ? "" : "s"} pendiente${pendientes.length === 1 ? "" : "s"}. Se calculan solos a partir de los datos; cuando el problema se resuelve, el aviso desaparece.`
            : "Los avisos se calculan solos a partir de los datos: vencimientos, ajustes, deudas, servicios y facturación pendiente."
        }
      />
      <Avisos pendientes={pendientes} resueltas={resueltas} envios={envios} mandados={mandados} />
    </div>
  );
}
