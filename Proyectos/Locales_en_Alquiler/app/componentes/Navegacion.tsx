"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  Building2,
  ChevronDown,
  CalendarCheck,
  FileText,
  HandCoins,
  LogOut,
  Menu,
  Receipt,
  SlidersHorizontal,
  Users,
  Wallet,
  X,
  type LucideIcon,
  UserRound,
} from "lucide-react";
import { salir } from "@/app/login/acciones";

/*
  Menu lateral. Cliente porque necesita saber en que pantalla estamos para
  marcarla, y para abrirse y cerrarse en el celular. No toca datos: los grupos
  de gastos, el usuario y el filtro de propietario se los pasa el layout.
*/

const SECCIONES: { href: string; texto: string; icono: LucideIcon }[] = [
  { href: "/", texto: "Propietarios", icono: Users },
  { href: "/inquilinos", texto: "Inquilinos", icono: UserRound },
  { href: "/propiedades", texto: "Propiedades", icono: Building2 },
  { href: "/contratos", texto: "Contratos", icono: FileText },
  { href: "/gastos", texto: "Gastos", icono: Receipt },
  { href: "/cierre", texto: "Cierre", icono: CalendarCheck },
  { href: "/cobranzas", texto: "Cobranzas", icono: Wallet },
  { href: "/rendicion", texto: "Rendición", icono: HandCoins },
  { href: "/avisos", texto: "Avisos", icono: Bell },
  { href: "/parametros", texto: "Parámetros", icono: SlidersHorizontal },
];

function estaEn(ruta: string, href: string): boolean {
  // La lista de propietarios es la entrada, y sus fichas cuelgan de ella.
  if (href === "/") return ruta === "/" || ruta.startsWith("/propietarios");
  return ruta === href || ruta.startsWith(`${href}/`);
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-sm font-bold text-white"
        aria-hidden
      >
        A
      </span>
      <span className="text-base font-semibold tracking-tight text-white">Alquileres</span>
    </Link>
  );
}

export function Navegacion({
  conGastos,
  usuario,
  filtro,
}: {
  /** Si existe algun grupo de gastos. Sin grupos, "Gastos" no aparece. */
  conGastos: boolean;
  /** El usuario de la cuenta que entro. */
  usuario: string;
  /** El selector de propietario, arriba de las secciones. */
  filtro?: ReactNode;
}) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const lista = useRef<HTMLElement>(null);
  // Si quedan secciones arriba o abajo de lo que entra en la pantalla.
  const [hayArriba, setHayArriba] = useState(false);
  const [hayAbajo, setHayAbajo] = useState(false);

  function medir() {
    const n = lista.current;
    if (!n) return;
    setHayArriba(n.scrollTop > 4);
    setHayAbajo(n.scrollTop + n.clientHeight < n.scrollHeight - 4);
  }

  useEffect(() => {
    const n = lista.current;
    if (!n) return;
    const observador = new ResizeObserver(() => medir());
    observador.observe(n);
    return () => observador.disconnect();
  }, []);
  const secciones = SECCIONES.filter((s) => conGastos || s.href !== "/gastos");

  return (
    <>
      {/* En pantallas chicas, una barra arriba con el boton del menu. */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-slate-900 px-4 py-3 lg:hidden print:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setAbierto(true)}
          aria-label="Abrir el menú"
          className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {abierto && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setAbierto(false)}
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-slate-900 text-slate-300 transition-transform duration-200 lg:translate-x-0 print:hidden ${
          abierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Logo />
          <button
            type="button"
            onClick={() => setAbierto(false)}
            aria-label="Cerrar el menú"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {filtro && <div className="px-4 pb-4">{filtro}</div>}

        {/* Sin barra de scroll: si no entra todo, un degrade avisa que hay mas
            y la flecha baja. Se sigue pudiendo scrollear con la rueda o el dedo. */}
        <div className="relative min-h-0 flex-1">
          <nav
            ref={lista}
            onScroll={medir}
            className="h-full space-y-0.5 overflow-y-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {secciones.map((s) => {
              const activa = estaEn(ruta, s.href);
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={() => setAbierto(false)}
                  aria-current={activa ? "page" : undefined}
                  className={
                    activa
                      ? "flex items-center gap-3 rounded-lg border-l-[3px] border-blue-500 bg-slate-800 px-3 py-2 text-sm font-medium text-white"
                      : "flex items-center gap-3 rounded-lg border-l-[3px] border-transparent px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800/60 hover:text-white"
                  }
                >
                  <s.icono className="h-4 w-4 shrink-0" aria-hidden />
                  {s.texto}
                </Link>
              );
            })}
          </nav>
          {hayArriba && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-linear-to-b from-slate-900 to-transparent" />
          )}
          {hayAbajo && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-12 items-end justify-center bg-linear-to-t from-slate-900 via-slate-900/80 to-transparent pb-1">
              <button
                type="button"
                onClick={() => lista.current?.scrollBy({ top: lista.current.clientHeight * 0.7, behavior: "smooth" })}
                aria-label="Ver más secciones"
                className="pointer-events-auto rounded-full p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <ChevronDown className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-slate-800 px-5 py-4">
          <p className="truncate text-sm font-medium text-white">{usuario}</p>
          <form action={salir}>
            <button className="mt-2 flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
              <LogOut className="h-4 w-4" aria-hidden />
              Salir
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
