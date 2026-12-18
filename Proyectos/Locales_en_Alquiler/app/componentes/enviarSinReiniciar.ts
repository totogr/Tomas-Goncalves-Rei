import { startTransition, type FormEvent } from "react";

/*
  React 19 reinicia el formulario despues de correr una accion pasada por
  `<form action>`. Los campos de texto controlados sobreviven, pero los select
  y los checkbox vuelven a su valor inicial en pantalla aunque el estado diga
  otra cosa: el usuario ve la propiedad sin elegir y, si reenvia, se manda
  vacia. Enviando desde onSubmit no hay reinicio y lo cargado queda como estaba.
*/
export function enviarSinReiniciar(accion: (datos: FormData) => void) {
  return (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const datos = new FormData(
      evento.currentTarget,
      (evento.nativeEvent as SubmitEvent).submitter,
    );
    startTransition(() => accion(datos));
  };
}
