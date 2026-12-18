import { Check } from "lucide-react";
import type { ReactNode } from "react";

/*
  Login y registro: a la izquierda un panel oscuro con lo que hace el sistema,
  a la derecha el formulario. En el celular el panel queda arriba, solo con el
  nombre.
*/

const QUE_HACE = [
  "Cerrá el mes y liquidá cada contrato",
  "Registrá los cobros y seguí la mora",
  "Rendile a cada propietario lo suyo",
];

export function PantallaEntrada({
  titulo,
  bajada,
  pie,
  children,
}: {
  titulo: string;
  bajada: string;
  /** Debajo del formulario: el enlace a la otra pantalla. */
  pie: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="flex flex-col justify-between gap-8 bg-linear-to-br from-slate-900 via-slate-900 to-blue-900 px-8 py-6 text-slate-300 lg:w-[45%] lg:px-12 lg:py-12">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500 text-base font-bold text-white"
            aria-hidden
          >
            A
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">Alquileres</span>
        </div>
        <div className="hidden lg:block">
          <p className="text-3xl leading-tight font-bold text-white">
            Administrá tus alquileres
            <br />
            en un solo lugar.
          </p>
          <ul className="mt-6 space-y-3">
            {QUE_HACE.map((texto) => (
              <li key={texto} className="flex items-center gap-3">
                <Check className="h-5 w-5 shrink-0 text-blue-400" aria-hidden />
                {texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="hidden text-sm text-slate-500 lg:block">TP GDSI · FIUBA</p>
      </aside>

      <main className="flex flex-1 items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{titulo}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{bajada}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-slate-600">{pie}</p>
        </div>
      </main>
    </div>
  );
}
