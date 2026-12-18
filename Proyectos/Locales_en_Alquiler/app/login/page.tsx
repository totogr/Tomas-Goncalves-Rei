import Link from "next/link";
import type { Metadata } from "next";
import { FormularioEntrada } from "./FormularioEntrada";
import { PantallaEntrada } from "./PantallaEntrada";

export const metadata: Metadata = { title: "Entrar · Administración de alquileres" };

export default function LoginPage() {
  return (
    <PantallaEntrada
      titulo="Entrar"
      bajada="Cada administración entra con su usuario y ve solo lo suyo."
      pie={
        <>
          ¿No tenés cuenta?{" "}
          <Link href="/registro" className="font-semibold text-blue-600 hover:underline">
            Registrate
          </Link>
        </>
      }
    >
      <FormularioEntrada modo="entrar" />
    </PantallaEntrada>
  );
}
