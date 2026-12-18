import type {
  Contrato,
  CriterioProrrateoGastos,
  Gasto,
  GrupoGastos,
  Indices,
  Local,
  Locatario,
  MesesServicio,
  PagoServicio,
  Parametros,
  Propietario,
  Servicio,
  TipoActualizacion,
  TipoMora,
  TipoPropiedad,
} from "@/lib/dominio/tipos";
import { sinIndices } from "@/lib/dominio/indices";
import type { RendicionPagada } from "@/lib/dominio/rendicion";
import type { Arreglo } from "@/lib/dominio/arreglos";

const TIPOS: TipoPropiedad[] = ["local", "depto", "casa", "ph"];
const CRITERIOS: CriterioProrrateoGastos[] = ["coeficiente", "partes_iguales", "superficie"];
const TIPOS_ACTUALIZACION: TipoActualizacion[] = ["fijo", "ipc", "icl"];
const TIPOS_MORA: TipoMora[] = ["mensual", "ninguna", "diaria"];

/** Un valor que no se reconoce cae en el primero de la lista: nunca en undefined. */
function deLaLista<T extends string>(valor: string, lista: T[]): T {
  return (lista as string[]).includes(valor) ? (valor as T) : lista[0];
}

type FilaLocal = {
  id: string;
  codigo: string;
  descripcion: string;
  superficie_m2: number;
  coeficiente_gastos: number;
  propietario_id: string;
  grupo_id: string | null;
  tipo: string;
  direccion: string | null;
  dado_de_baja_el?: string | null;
};

export function aLocal(fila: FilaLocal): Local {
  return {
    id: fila.id,
    codigo: fila.codigo,
    descripcion: fila.descripcion,
    superficieM2: Number(fila.superficie_m2),
    coeficienteGastos: Number(fila.coeficiente_gastos),
    propietarioId: fila.propietario_id,
    grupoId: fila.grupo_id,
    tipo: deLaLista(fila.tipo, TIPOS),
    direccion: fila.direccion ?? "",
    dadoDeBajaEl: fila.dado_de_baja_el ?? null,
  };
}

type FilaLocatario = {
  id: string;
  razon_social: string;
  cuit: string;
  email: string;
  telefono: string;
};

export function aLocatario(fila: FilaLocatario): Locatario {
  return {
    id: fila.id,
    razonSocial: fila.razon_social,
    cuit: fila.cuit,
    email: fila.email,
    telefono: fila.telefono,
  };
}

type FilaContrato = {
  id: string;
  local_id: string;
  locatario_id: string;
  fecha_inicio: string;
  fecha_fin: string;
  alquiler_base: number;
  actualizacion_periodicidad_meses: number;
  actualizacion_porcentaje: number;
  actualizacion_mes_ancla: number;
  tiene_componente_variable: boolean;
  porcentaje_facturacion: number;
  dia_vencimiento: number;
  fecha_fin_pactada: string | null;
  actualizacion_tipo: string;
  mora_tipo: string;
  mora_tasa: number;
  deposito_monto?: number;
  deposito_recibido_el?: string | null;
};

export function aContrato(fila: FilaContrato): Contrato {
  return {
    id: fila.id,
    localId: fila.local_id,
    locatarioId: fila.locatario_id,
    fechaInicio: fila.fecha_inicio,
    fechaFin: fila.fecha_fin,
    alquilerBase: Number(fila.alquiler_base),
    actualizacionPeriodicidadMeses: fila.actualizacion_periodicidad_meses,
    actualizacionPorcentaje: Number(fila.actualizacion_porcentaje),
    actualizacionMesAncla: fila.actualizacion_mes_ancla,
    tieneComponenteVariable: fila.tiene_componente_variable,
    porcentajeFacturacion: Number(fila.porcentaje_facturacion),
    diaVencimiento: fila.dia_vencimiento,
    fechaFinPactada: fila.fecha_fin_pactada,
    actualizacionTipo: deLaLista(fila.actualizacion_tipo, TIPOS_ACTUALIZACION),
    moraTipo: deLaLista(fila.mora_tipo, TIPOS_MORA),
    moraTasa: Number(fila.mora_tasa),
    depositoMonto: Number(fila.deposito_monto ?? 0),
    depositoRecibidoEl: fila.deposito_recibido_el ?? null,
  };
}

type FilaGasto = {
  id: string;
  periodo: string;
  concepto: string;
  monto: number;
  proveedor: string;
  grupo_id: string;
};

export function aGasto(fila: FilaGasto): Gasto {
  return {
    id: fila.id,
    periodo: fila.periodo,
    concepto: fila.concepto,
    monto: Number(fila.monto),
    proveedor: fila.proveedor,
    grupoId: fila.grupo_id,
  };
}

type FilaPropietario = {
  id: string;
  nombre: string;
  cuit: string;
  email: string;
  telefono: string;
  comision_porcentaje: number;
  dado_de_baja_el?: string | null;
};

export function aPropietario(fila: FilaPropietario): Propietario {
  return {
    id: fila.id,
    nombre: fila.nombre,
    cuit: fila.cuit,
    email: fila.email,
    telefono: fila.telefono,
    comisionPorcentaje: Number(fila.comision_porcentaje),
    dadoDeBajaEl: fila.dado_de_baja_el ?? null,
  };
}

type FilaGrupoGastos = {
  id: string;
  propietario_id: string;
  nombre: string;
  criterio_prorrateo: string;
};

export function aGrupoGastos(fila: FilaGrupoGastos): GrupoGastos {
  return {
    id: fila.id,
    propietarioId: fila.propietario_id,
    nombre: fila.nombre,
    criterioProrrateo: deLaLista(fila.criterio_prorrateo, CRITERIOS),
  };
}

const PERIODO = /^\d{4}-(0[1-9]|1[0-2])$/;

export function aParametros(filas: { clave: string; valor: string }[]): Parametros {
  const mapa = new Map(filas.map((f) => [f.clave, f.valor]));
  const desde = mapa.get("comision_solo_alquiler_desde") ?? "";
  return {
    baseComision: mapa.get("base_comision") === "facturado" ? "facturado" : "cobrado",
    comisionSoloAlquilerDesde: PERIODO.test(desde) ? desde : null,
  };
}

export function aIndices(
  filas: { tipo: string; periodo: string; valor: number }[],
): Indices {
  const indices = sinIndices();
  for (const f of filas) {
    if (f.tipo === "ipc" || f.tipo === "icl") indices[f.tipo].set(f.periodo, Number(f.valor));
  }
  return indices;
}

const MESES_SERVICIO: MesesServicio[] = ["todos", "pares", "impares"];

export function aServicio(fila: {
  id: string;
  local_id: string;
  nombre: string;
  meses: string;
  desde: string;
  hasta: string | null;
}): Servicio {
  return {
    id: fila.id,
    localId: fila.local_id,
    nombre: fila.nombre,
    meses: deLaLista(fila.meses, MESES_SERVICIO),
    desde: fila.desde,
    hasta: fila.hasta,
  };
}

export function aPagoServicio(fila: { servicio_id: string; periodo: string; fecha: string }): PagoServicio {
  return { servicioId: fila.servicio_id, periodo: fila.periodo, fecha: fila.fecha.slice(0, 10) };
}

export function aRendicionPagada(fila: {
  id: string;
  propietario_id: string;
  periodo: string;
  pagada_el: string;
  medio: string;
  total_cobrado: number;
  cobrado_meses_anteriores: number;
  total_gastos: number;
  gastos_locales_vacantes: number;
  comision: number;
  neto_al_duenio: number;
  arreglos?: number;
  retenido_deposito?: number;
}): RendicionPagada {
  return {
    id: fila.id,
    propietarioId: fila.propietario_id,
    periodo: fila.periodo,
    pagadaEl: fila.pagada_el.slice(0, 10),
    medio: fila.medio,
    totalCobrado: Number(fila.total_cobrado),
    cobradoMesesAnteriores: Number(fila.cobrado_meses_anteriores),
    totalGastos: Number(fila.total_gastos),
    gastosLocalesVacantes: Number(fila.gastos_locales_vacantes),
    comision: Number(fila.comision),
    netoAlDuenio: Number(fila.neto_al_duenio),
    arreglos: Number(fila.arreglos ?? 0),
    retenidoDeposito: Number(fila.retenido_deposito ?? 0),
  };
}

export function aArreglo(fila: {
  id: string;
  local_id: string;
  contrato_id: string | null;
  fecha: string;
  descripcion: string;
  monto: number;
  pagado_por: string;
  periodo: string;
}): Arreglo {
  return {
    id: fila.id,
    localId: fila.local_id,
    contratoId: fila.contrato_id,
    fecha: fila.fecha.slice(0, 10),
    descripcion: fila.descripcion,
    monto: Number(fila.monto),
    pagadoPor: fila.pagado_por === "inquilino" ? "inquilino" : "administracion",
    periodo: fila.periodo,
  };
}
