import "server-only";
import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { DocumentoPdf } from "./DocumentoPdf";
import type { DatosDocumento } from "./datos";

/*
  "Descargar PDF": el documento armado en el servidor y devuelto como archivo,
  sin pasar por el dialogo de impresion. Usa la sesion de quien lo pide, asi
  que RLS no deja bajar el de otra cuenta.
*/
export async function respuestaPdf(datos: DatosDocumento, nombre: string): Promise<Response> {
  const documento = createElement(DocumentoPdf, datos) as ReactElement<DocumentProps>;
  const pdf = await renderToBuffer(documento);
  // Nombre solo con ASCII.
  const archivo = nombre.replace(/[^A-Za-z0-9._-]/g, "_");
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${archivo}"`,
      "Cache-Control": "no-store",
    },
  });
}
