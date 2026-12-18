import { datosDelRecibo } from "../../../documentos/datos";
import { respuestaPdf } from "../../../documentos/respuestaPdf";

export async function GET(
  _pedido: Request,
  { params }: { params: Promise<{ pagoId: string }> },
): Promise<Response> {
  const { pagoId } = await params;
  const datos = await datosDelRecibo(pagoId);
  if (!datos) return new Response("No existe ese recibo.", { status: 404 });
  const numero = String(datos.recibo.numero).padStart(4, "0");
  return respuestaPdf(datos, `recibo-${numero}.pdf`);
}
