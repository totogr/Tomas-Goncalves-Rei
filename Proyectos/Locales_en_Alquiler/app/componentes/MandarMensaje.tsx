"use client";

import { useState, useTransition } from "react";
import { Copy, Mail, MessageCircle } from "lucide-react";
import { anotarMensaje } from "@/app/acciones";
import { BOTON_CHICO } from "@/app/componentes/ui";
import { fechaLegible } from "@/lib/formato";
import {
  enlaceMail,
  enlaceWhatsApp,
  mailValido,
  telefonoParaWhatsApp,
  type Canal,
  type Mensaje,
  type MensajeMandado,
} from "@/lib/mensajes";

/*
  WhatsApp, Mail y Copiar. Los dos primeros son links comunes que abren el
  mensaje ya escrito en otra pestaña; al tocarlos se anota que se mando. El
  sistema no sabe si de verdad se envio: el administrador revisa, adjunta el
  PDF y aprieta Enviar. Copiar no anota: no se sabe por donde se va a mandar.
*/

const APAGADO = `${BOTON_CHICO} cursor-not-allowed opacity-50 hover:bg-white`;
const NOMBRE_CANAL: Record<Canal, string> = { whatsapp: "WhatsApp", mail: "mail" };

type Props = {
  clave: string;
  mensaje: Mensaje;
  telefono: string;
  email: string;
  ultimo: MensajeMandado | null;
  /** En tablas: solo los iconos. */
  chico?: boolean;
};

export function MandarMensaje({ clave, mensaje, telefono, email, ultimo, chico = false }: Props) {
  const [, startTransition] = useTransition();
  const [copiado, setCopiado] = useState(false);
  const numero = telefonoParaWhatsApp(telefono);
  const correo = mailValido(email);
  const sinWhatsApp = telefono.trim()
    ? "Revisá el teléfono: cargalo con el código de área y sin el 15"
    : "Falta el teléfono";

  function anotar(canal: Canal) {
    // No frena el link: se abre igual aunque la anotacion tarde o falle.
    startTransition(async () => {
      await anotarMensaje(clave, canal);
    });
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(`${mensaje.asunto}\n\n${mensaje.texto}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin permiso para el portapapeles: no hay nada que hacer.
    }
  }

  const icono = "h-3.5 w-3.5";
  const etiqueta = (texto: string) => (chico ? { "aria-label": texto, title: texto } : {});

  return (
    <div className={chico ? "flex flex-wrap items-center gap-1.5" : "space-y-1.5"}>
      <div className={chico ? "flex items-center gap-1.5" : "flex flex-wrap items-center gap-1.5"}>
        {numero ? (
          <a
            href={enlaceWhatsApp(numero, mensaje.texto)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => anotar("whatsapp")}
            className={BOTON_CHICO}
            {...etiqueta("Mandar por WhatsApp")}
          >
            <MessageCircle className={icono} aria-hidden />
            {!chico && "WhatsApp"}
          </a>
        ) : (
          <span className={APAGADO} title={sinWhatsApp} aria-disabled="true">
            <MessageCircle className={icono} aria-hidden />
            {chico ? <span className="sr-only">{sinWhatsApp}</span> : "WhatsApp"}
          </span>
        )}

        {correo ? (
          <a
            href={enlaceMail(correo, mensaje)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => anotar("mail")}
            className={BOTON_CHICO}
            {...etiqueta("Mandar por mail")}
          >
            <Mail className={icono} aria-hidden />
            {!chico && "Mail"}
          </a>
        ) : (
          <span className={APAGADO} title="Falta el mail" aria-disabled="true">
            <Mail className={icono} aria-hidden />
            {chico ? <span className="sr-only">Falta el mail</span> : "Mail"}
          </span>
        )}

        <button type="button" onClick={copiar} className={BOTON_CHICO} {...etiqueta("Copiar el mensaje")}>
          <Copy className={icono} aria-hidden />
          {!chico && (copiado ? "Copiado" : "Copiar")}
        </button>
        {chico && copiado && <span className="text-xs text-emerald-700">Copiado</span>}
      </div>

      {ultimo && (
        <p className="text-xs text-emerald-700">
          {chico
            ? `✓ ${fechaLegible(ultimo.mandadoEl).slice(0, 5)}`
            : `Mandado por ${NOMBRE_CANAL[ultimo.canal]} el ${fechaLegible(ultimo.mandadoEl)}`}
        </p>
      )}
    </div>
  );
}
