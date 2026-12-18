/** Un mes de calendario. Formato "AAAA-MM", por ejemplo "2026-03". */
export type Periodo = string;

/** Fecha de calendario. Formato "AAAA-MM-DD". */
export type Fecha = string;

/** Que es cada propiedad. "Local" es uno de los tipos, no el nombre de todas. */
export type TipoPropiedad = "local" | "depto" | "casa" | "ph";

/** El dueno de una o varias propiedades. No opera el sistema: se le rinde. */
export type Propietario = {
  id: string;
  nombre: string;
  cuit: string;
  email: string;
  telefono: string;
  /** Comision del administrador sobre lo de este propietario. 0.05 = 5%. */
  comisionPorcentaje: number;
  /** Desde que dia no esta mas. Ausente o null: activo. Ver lib/dominio/bajas.ts. */
  dadoDeBajaEl?: Fecha | null;
};

/**
 * Una propiedad: local, depto, casa o PH. En la base y en el codigo se sigue
 * llamando "local" porque asi nacio el sistema; en pantalla dice "propiedad".
 */
export type Local = {
  id: string;
  codigo: string;
  descripcion: string;
  superficieM2: number;
  /** Proporcion de los gastos de SU GRUPO que le toca. Los de un grupo suman 1. */
  coeficienteGastos: number;
  propietarioId: string;
  /** El grupo de gastos comunes en que esta. null si no esta en ninguno. */
  grupoId: string | null;
  tipo: TipoPropiedad;
  direccion: string;
  /** Desde que dia no esta mas. Ausente o null: activo. Ver lib/dominio/bajas.ts. */
  dadoDeBajaEl?: Fecha | null;
};

export type Locatario = {
  id: string;
  razonSocial: string;
  cuit: string;
  email: string;
  telefono: string;
};

/** Como se cobra el atraso. "mensual": tasa sobre el saldo; "diaria": por cada dia. */
export type TipoMora = "ninguna" | "mensual" | "diaria";

/** Como sube el alquiler en cada ajuste: un % pactado, o lo que dio un indice. */
export type TipoActualizacion = "fijo" | "ipc" | "icl";

export type TipoIndice = "ipc" | "icl";

/** Valores de cada indice por periodo, tal como los publica el organismo. */
export type Indices = Record<TipoIndice, Map<Periodo, number>>;

/** El indice que hace falta cargar para poder calcular un alquiler. */
export type IndiceFaltante = { tipo: TipoIndice; periodo: Periodo };

export type Contrato = {
  id: string;
  localId: string;
  locatarioId: string;
  fechaInicio: Fecha;
  fechaFin: Fecha;
  /** Alquiler pactado al firmar. Las actualizaciones se calculan sobre este valor. */
  alquilerBase: number;
  /** Cada cuantos meses se actualiza. 0 = nunca se actualiza. */
  actualizacionPeriodicidadMeses: number;
  /** Cuanto sube en cada actualizacion. 0.10 = 10%. */
  actualizacionPorcentaje: number;
  /** Mes desde el que se cuenta la periodicidad. 1 = enero, 12 = diciembre. */
  actualizacionMesAncla: number;
  tieneComponenteVariable: boolean;
  /** Porcentaje sobre la facturacion declarada. 0.05 = 5%. */
  porcentajeFacturacion: number;
  /** Dia del mes en que vence la liquidacion. */
  diaVencimiento: number;
  /**
   * Si hubo baja anticipada, el fin que se habia pactado. null si no hubo.
   * `fechaFin` es siempre el ultimo dia real de vigencia.
   */
  fechaFinPactada: Fecha | null;
  /** Con "fijo" el aumento es actualizacionPorcentaje; con un indice, lo que dio el indice. */
  actualizacionTipo: TipoActualizacion;
  moraTipo: TipoMora;
  /** Mensual o diaria segun moraTipo. 0.05 = 5%. 0 si no hay mora. */
  moraTasa: number;
  /** Deposito en garantia, en pesos (S2). 0 o ausente = sin deposito. */
  depositoMonto?: number;
  depositoRecibidoEl?: Fecha | null;
};

export type Gasto = {
  id: string;
  periodo: Periodo;
  concepto: string;
  monto: number;
  proveedor: string;
  /** El grupo de propiedades entre las que se reparte. */
  grupoId: string;
};

export type FacturacionDeclarada = {
  id: string;
  contratoId: string;
  periodo: Periodo;
  montoDeclarado: number;
};

export type TipoRenglon = "alquiler" | "variable" | "gastos_comunes" | "mora" | "mora_perdonada" | "arreglo";

export type Renglon = {
  tipo: TipoRenglon;
  descripcion: string;
  monto: number;
};

export type EstadoLiquidacion = "emitida" | "parcial" | "pagada" | "vencida";

export type Liquidacion = {
  id: string;
  localId: string;
  contratoId: string;
  periodo: Periodo;
  fechaEmision: Fecha;
  fechaVencimiento: Fecha;
  renglones: Renglon[];
  total: number;
  estado: EstadoLiquidacion;
};

export type Pago = {
  id: string;
  liquidacionId: string;
  fecha: Fecha;
  monto: number;
  medio: string;
};

export type Rendicion = {
  propietarioId: string;
  periodo: Periodo;
  totalCobrado: number;
  totalGastos: number;
  gastosLocalesVacantes: number;
  comision: number;
  netoAlDuenio: number;
  /** Detalle de quien no pago. El dueno siempre lo pregunta. */
  deudores: { codigoLocal: string; saldo: number }[];
  /** Cobros de meses ya rendidos que entraron despues: van en esta. */
  cobradoMesesAnteriores: number;
  tardios: { codigoLocal: string; periodo: Periodo; monto: number }[];
  /** Los pagos que se le entregan al dueño con esta rendicion. */
  pagoIds: string[];
  /** Por propiedad, para la pantalla y el PDF. */
  detalle: { codigoLocal: string; total: number; cobrado: number; saldo: number }[];
  /** Arreglos que pago la administracion: se descuentan al dueño. */
  arreglos: number;
  detalleArreglos: { codigoLocal: string; descripcion: string; monto: number }[];
  /** Lo retenido del deposito por daños en las salidas del mes: va al dueño (S4: sin comision). */
  retenidoDeposito: number;
};

export type CriterioProrrateoGastos =
  | "coeficiente"
  | "partes_iguales"
  | "superficie";

/**
 * Propiedades de un mismo propietario que comparten gastos comunes: una
 * galeria, o un edificio. Un propietario puede tener varios (uno por edificio)
 * o ninguno. Una propiedad esta en un grupo o en ninguno.
 */
export type GrupoGastos = {
  id: string;
  propietarioId: string;
  nombre: string;
  criterioProrrateo: CriterioProrrateoGastos;
};

/**
 * La decision global que queda a validar en entrevista. La comision, el
 * reparto de gastos y la mora ya no estan aca: van en cada propietario, grupo
 * y contrato.
 */
export type Parametros = {
  baseComision: "cobrado" | "facturado";
  /**
   * Desde que mes la comision es solo sobre el alquiler y la parte variable
   * (sin expensas ni mora). null = siempre. Las cuentas que ya existian antes
   * de la v3 lo tienen en el mes en que se publico, para no cambiar los meses
   * ya rendidos.
   */
  comisionSoloAlquilerDesde: Periodo | null;
};

/** "todos" = mensual; "pares" / "impares" = bimestral, en esos meses. */
export type MesesServicio = "todos" | "pares" | "impares";

/**
 * Un servicio o expensa que el inquilino paga directo y el administrador
 * controla: no se cobra ni se reparte, solo se marca si trajo el comprobante.
 */
export type Servicio = {
  id: string;
  localId: string;
  nombre: string;
  meses: MesesServicio;
  /** Primer periodo en que se controla. */
  desde: Periodo;
  /** Primer periodo en que ya NO se controla. null si sigue. */
  hasta: Periodo | null;
};

/** Que el inquilino trajo el comprobante de ese servicio en ese mes. */
export type PagoServicio = { servicioId: string; periodo: Periodo; fecha: Fecha };
