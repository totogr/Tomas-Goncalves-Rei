import Link from "next/link";
import type { Metadata } from "next";
import { FormularioEntrada } from "../login/FormularioEntrada";
import { PantallaEntrada } from "../login/PantallaEntrada";

export const metadata: Metadata = { title: "Crear cuenta · Administración de alquileres" };

export default function RegistroPage() {
  return (
    <PantallaEntrada
      titulo="Crear cuenta"
      bajada="Arranca vacía: cargás tus propietarios, propiedades y contratos desde cero."
      pie={
        <>
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            Entrá
          </Link>
        </>
      }
    >
      <FormularioEntrada modo="registro" />
    </PantallaEntrada>
  );
}
