import type { Metadata } from "next";
import { Navegacion } from "./componentes/Navegacion";
import { SinRuedaEnNumeros } from "./componentes/SinRuedaEnNumeros";
import { FiltroPropietario } from "./componentes/FiltroPropietario";
import { Avisador } from "./componentes/Avisador";
import { traerGrupos, traerPropietarios } from "@/lib/db/consultas";
import { filtroPropietario } from "@/lib/filtro";
import { avisoPendiente } from "@/lib/aviso";
import { usuarioActual } from "@/lib/sesion";
import { activoElDia } from "@/lib/dominio/bajas";
import { hoy } from "@/lib/reloj";
import "./globals.css";

export const metadata: Metadata = {
  title: "Administración de alquileres",
  description: "Demo del TP de GDSI — administración de alquileres de terceros",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Sin sesion (login y registro) no hay menu. No protege nada: eso lo hacen
  // el proxy y RLS.
  const usuario = await usuarioActual();
  // Los gastos comunes son opcionales: sin ningun grupo, el menu no los muestra.
  const conGastos = usuario !== null && (await traerGrupos()).length > 0;
  // Con un solo propietario no hay nada que filtrar: el selector no aparece.
  const propietarios = usuario ? (await traerPropietarios()).filter((p) => activoElDia(p, hoy())) : [];
  const filtro = await filtroPropietario(propietarios);

  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased print:bg-white">
        {usuario ? (
          <>
            <Navegacion
              conGastos={conGastos}
              usuario={usuario.usuario}
              filtro={
                propietarios.length > 1 ? (
                  <FiltroPropietario
                    propietarios={propietarios.map((p) => ({ id: p.id, nombre: p.nombre }))}
                    elegido={filtro}
                  />
                ) : undefined
              }
            />
            <main className="px-4 py-8 lg:pr-8 lg:pl-68 print:p-0">
              <div className="mx-auto max-w-6xl print:max-w-none">{children}</div>
            </main>
          </>
        ) : (
          // Login y registro ocupan toda la pantalla, sin menu.
          children
        )}
        <SinRuedaEnNumeros />
        <Avisador aviso={await avisoPendiente()} />
      </body>
    </html>
  );
}
