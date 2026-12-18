"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { guardarGrupoDeGastos } from "../../acciones";
import { ESTADO_GRUPO_INICIAL } from "./estado";
import { enviarSinReiniciar } from "@/app/componentes/enviarSinReiniciar";
import { NOMBRE_CRITERIO, NOMBRE_TIPO } from "@/lib/dominio/propietarios";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  CAMPO,
  CAMPO_CON_ERROR,
  Campo,
  Panel,
} from "@/app/componentes/ui";
import type { CriterioProrrateoGastos, GrupoGastos, Local } from "@/lib/dominio/tipos";

/*
  Controlado a proposito, como el alta de contrato: si la validacion rechaza el
  grupo, lo tildado y los coeficientes siguen en pantalla.
*/
export function FormularioGrupo({
  propietarioId,
  grupo,
  propiedades,
  nombreDeGrupo,
}: {
  propietarioId: string;
  /** null si es un grupo nuevo. */
  grupo: GrupoGastos | null;
  /** Todas las propiedades del propietario. */
  propiedades: Local[];
  /** Nombre de cada grupo del propietario, para decir donde esta cada propiedad. */
  nombreDeGrupo: Record<string, string>;
}) {
  const [estado, accion, enviando] = useActionState(
    guardarGrupoDeGastos,
    ESTADO_GRUPO_INICIAL,
  );
  const errores = estado.errores;

  const esDeEste = (l: Local) => grupo !== null && l.grupoId === grupo.id;
  const [nombre, setNombre] = useState(grupo?.nombre ?? "");
  const [criterio, setCriterio] = useState<CriterioProrrateoGastos>(
    grupo?.criterioProrrateo ?? "partes_iguales",
  );
  const [elegidas, setElegidas] = useState<Set<string>>(
    () => new Set(propiedades.filter(esDeEste).map((l) => l.id)),
  );
  const [coeficientes, setCoeficientes] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      propiedades.map((l) => [
        l.id,
        esDeEste(l) ? String(Math.round(l.coeficienteGastos * 10000) / 100) : "",
      ]),
    ),
  );

  const alternar = (id: string) =>
    setElegidas((antes) => {
      const despues = new Set(antes);
      if (despues.has(id)) despues.delete(id);
      else despues.add(id);
      return despues;
    });

  const suma = [...elegidas].reduce(
    (s, id) => s + (Number((coeficientes[id] ?? "").replace(",", ".")) || 0),
    0,
  );

  return (
    <form onSubmit={enviarSinReiniciar(accion)} className="space-y-5">
      <input type="hidden" name="propietarioId" value={propietarioId} />
      <input type="hidden" name="grupoId" value={grupo?.id ?? ""} />

      <Panel className="grid gap-5 p-5 sm:grid-cols-2">
        <Campo
          etiqueta="Nombre del grupo"
          error={errores.nombre}
          ayuda="Cómo lo reconocés: el nombre del edificio o de la galería."
        >
          <input
            name="nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Edificio Corrientes 1234"
            className={`${errores.nombre ? CAMPO_CON_ERROR : CAMPO} w-full`}
          />
        </Campo>
        <Campo
          etiqueta="Cómo se reparten"
          error={errores.criterio}
          ayuda="Por coeficiente, cada propiedad paga el porcentaje que le pongas abajo. En partes iguales o por metros, lo calcula el sistema."
        >
          <select
            name="criterio"
            value={criterio}
            onChange={(e) => setCriterio(e.target.value as CriterioProrrateoGastos)}
            className={`${CAMPO} w-full`}
          >
            {Object.entries(NOMBRE_CRITERIO).map(([valor, texto]) => (
              <option key={valor} value={valor}>
                {texto}
              </option>
            ))}
          </select>
        </Campo>
      </Panel>

      <Panel className="p-5">
        <h2 className="text-sm font-semibold text-slate-900">Propiedades del grupo</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Tildá las que comparten estos gastos. Una propiedad puede estar en un solo grupo.
        </p>
        <ul className="mt-4 divide-y divide-slate-200">
          {propiedades.map((l) => {
            const enOtro =
              l.grupoId && !esDeEste(l) ? (nombreDeGrupo[l.grupoId] ?? "otro grupo") : null;
            const tildada = elegidas.has(l.id);
            return (
              <li key={l.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                <label
                  className={`flex flex-1 items-center gap-2.5 ${enOtro ? "text-slate-500" : "text-slate-700"}`}
                >
                  <input
                    type="checkbox"
                    name="propiedad"
                    value={l.id}
                    checked={tildada}
                    disabled={Boolean(enOtro)}
                    onChange={() => alternar(l.id)}
                  />
                  <span className="font-semibold">{l.codigo}</span>
                  <span>
                    {NOMBRE_TIPO[l.tipo]}
                    {l.direccion ? ` · ${l.direccion}` : ""}
                  </span>
                  {enOtro && <span className="text-xs">(está en {enOtro})</span>}
                </label>
                {criterio === "coeficiente" && tildada && (
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <input
                      name={`coeficiente_${l.id}`}
                      value={coeficientes[l.id] ?? ""}
                      onChange={(e) =>
                        setCoeficientes({ ...coeficientes, [l.id]: e.target.value })
                      }
                      inputMode="decimal"
                      aria-label={`Coeficiente de ${l.codigo}`}
                      className={`${CAMPO} w-24 px-2 py-1 text-right`}
                    />
                    %
                  </label>
                )}
              </li>
            );
          })}
        </ul>
        {criterio === "coeficiente" && elegidas.size > 0 && (
          <p
            className={`mt-3 text-xs font-medium ${Math.abs(suma - 100) < 0.01 ? "text-emerald-700" : "text-amber-700"}`}
          >
            Suman {suma.toFixed(2)}% (tienen que sumar 100%).
          </p>
        )}
        {errores.propiedades && (
          <p className="mt-3 flex gap-1.5 text-xs font-medium text-red-700">
            <span aria-hidden>⚠</span>
            <span>{errores.propiedades}</span>
          </p>
        )}
      </Panel>

      <div className="flex flex-wrap items-center gap-3">
        <button disabled={enviando} className={BOTON_PRIMARIO}>
          {enviando ? "Guardando…" : "Guardar grupo"}
        </button>
        <Link href={`/propietarios/${propietarioId}`} className={BOTON_SECUNDARIO}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
