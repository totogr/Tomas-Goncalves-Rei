import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { rigeSoloAlquiler } from "@/lib/dominio/rendicion";
import { usuarioActual } from "@/lib/sesion";
import { datosDeRendiciones } from "../datos";
import { DocumentoRendicion, DocumentoRendiciones } from "../DocumentoRendicion";

const PERIODO = /^\d{4}-(0[1-9]|1[0-2])$/;

function respuestaPdf(pdf: Buffer, nombre: string): Response {
  const archivo = nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${archivo}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

/*
  Con ?propietario= baja la rendicion de ese propietario. Sin el, todas las
  del mes en un solo PDF.
*/

export async function GET(pedido: Request): Promise<Response> {
  const url = new URL(pedido.url);
  const periodo = url.searchParams.get("periodo") ?? "";
  const propietarioId = url.searchParams.get("propietario") ?? "";
  if (!PERIODO.test(periodo)) return new Response("Falta el mes.", { status: 400 });

  const datos = await datosDeRendiciones(periodo);
  if (!datos.cerrado) return new Response("No hay rendición para descargar.", { status: 404 });
  const base = datos.entrada.parametros.baseComision;
  const sobre = rigeSoloAlquiler(periodo, datos.entrada.parametros) ? `el alquiler ${base}` : `lo ${base}`;
  const administracion = (await usuarioActual())?.usuario ?? "la administración";
  const pagadaDe = (id: string) => datos.pagadas.find((r) => r.propietarioId === id) ?? null;

  if (!propietarioId) {
    const rendiciones = datos.rendiciones.flatMap((rendicion) => {
      const propietario = datos.propietarios.find((p) => p.id === rendicion.propietarioId);
      return propietario ? [{ propietario, rendicion, pagada: pagadaDe(propietario.id), sobre }] : [];
    });
    if (rendiciones.length === 0) return new Response("No hay rendiciones para descargar.", { status: 404 });
    const documento = createElement(DocumentoRendiciones, {
      administracion,
      periodo,
      rendiciones,
    }) as ReactElement<DocumentProps>;
    return respuestaPdf(await renderToBuffer(documento), `rendiciones-${periodo}`);
  }

  const propietario = datos.propietarios.find((p) => p.id === propietarioId);
  const rendicion = datos.rendiciones.find((r) => r.propietarioId === propietarioId);
  if (!propietario || !rendicion) {
    return new Response("No hay rendición para descargar.", { status: 404 });
  }

  const documento = createElement(DocumentoRendicion, {
    administracion,
    propietario,
    periodo,
    rendicion,
    pagada: pagadaDe(propietarioId),
    sobre,
  }) as ReactElement<DocumentProps>;
  return respuestaPdf(await renderToBuffer(documento), `rendicion-${periodo}-${propietario.nombre}`);
}
