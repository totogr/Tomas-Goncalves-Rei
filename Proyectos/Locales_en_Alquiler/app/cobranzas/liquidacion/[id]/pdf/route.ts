import { datosDeLaHoja } from "../../../documentos/datos";
import { respuestaPdf } from "../../../documentos/respuestaPdf";

export async function GET(
  _pedido: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const datos = await datosDeLaHoja(id);
  if (!datos) return new Response("No existe esa liquidación.", { status: 404 });
  return respuestaPdf(datos, `liquidacion-${datos.hoja.periodo}-${datos.local.codigo}.pdf`);
}
