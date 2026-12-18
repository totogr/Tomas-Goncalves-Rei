-- Schema de la demo.
--
-- En local lo aplica solo: `npx supabase db reset` corre las migraciones y
-- despues el seed. En la nube se copia y pega en Supabase > SQL Editor.
-- Se puede correr varias veces: borra todo y lo vuelve a crear.

drop table if exists pago cascade;
drop table if exists liquidacion_renglon cascade;
drop table if exists liquidacion cascade;
drop table if exists rendicion cascade;
drop table if exists facturacion_declarada cascade;
drop table if exists gasto cascade;
drop table if exists contrato cascade;
drop table if exists locatario cascade;
drop table if exists local cascade;
drop table if exists parametro cascade;

create table local (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  descripcion text not null default '',
  superficie_m2 numeric not null default 0,
  coeficiente_gastos numeric not null default 0,
  estado text not null default 'vacante'
    check (estado in ('ocupado', 'vacante'))
);

create table locatario (
  id uuid primary key default gen_random_uuid(),
  razon_social text not null,
  cuit text not null default '',
  email text not null default '',
  telefono text not null default ''
);

create table contrato (
  id uuid primary key default gen_random_uuid(),
  local_id uuid not null references local(id) on delete cascade,
  locatario_id uuid not null references locatario(id) on delete cascade,
  fecha_inicio date not null,
  fecha_fin date not null,
  alquiler_base numeric not null,
  actualizacion_periodicidad_meses int not null default 0,
  actualizacion_porcentaje numeric not null default 0,
  actualizacion_mes_ancla int not null default 1
    check (actualizacion_mes_ancla between 1 and 12),
  tiene_componente_variable boolean not null default false,
  porcentaje_facturacion numeric not null default 0,
  dia_vencimiento int not null default 10
    check (dia_vencimiento between 1 and 31),
  estado text not null default 'vigente'
    check (estado in ('vigente', 'finalizado'))
);

create table facturacion_declarada (
  id uuid primary key default gen_random_uuid(),
  contrato_id uuid not null references contrato(id) on delete cascade,
  periodo text not null,
  monto_declarado numeric not null,
  unique (contrato_id, periodo)
);

create table gasto (
  id uuid primary key default gen_random_uuid(),
  periodo text not null,
  concepto text not null,
  monto numeric not null,
  proveedor text not null default ''
);

create table liquidacion (
  id uuid primary key default gen_random_uuid(),
  local_id uuid not null references local(id) on delete cascade,
  contrato_id uuid not null references contrato(id) on delete cascade,
  periodo text not null,
  fecha_emision date not null,
  fecha_vencimiento date not null,
  total numeric not null,
  estado text not null default 'emitida'
    check (estado in ('emitida', 'parcial', 'pagada', 'vencida')),
  unique (local_id, periodo)
);

create table liquidacion_renglon (
  id uuid primary key default gen_random_uuid(),
  liquidacion_id uuid not null references liquidacion(id) on delete cascade,
  tipo text not null
    check (tipo in ('alquiler', 'variable', 'gastos_comunes', 'mora')),
  descripcion text not null,
  monto numeric not null
);

create table pago (
  id uuid primary key default gen_random_uuid(),
  liquidacion_id uuid not null references liquidacion(id) on delete cascade,
  fecha date not null,
  monto numeric not null,
  medio text not null default 'transferencia'
);

create table rendicion (
  id uuid primary key default gen_random_uuid(),
  periodo text not null unique,
  total_cobrado numeric not null,
  total_gastos numeric not null,
  gastos_locales_vacantes numeric not null,
  comision numeric not null,
  neto_al_duenio numeric not null,
  fecha date not null default current_date
);

create table parametro (
  clave text primary key,
  valor text not null
);

create index on contrato (local_id);
create index on contrato (estado);
create index on gasto (periodo);
create index on liquidacion (periodo);
create index on liquidacion_renglon (liquidacion_id);
create index on pago (liquidacion_id);

-- Row Level Security: activado y SIN politicas.
-- Nadie puede leer ni escribir con la publishable key.
-- Todo el acceso pasa por el servidor con la secret key, que saltea RLS.
-- No desactivar: sin esto, cualquiera con la URL de la demo entra a la base.
alter table local enable row level security;
alter table locatario enable row level security;
alter table contrato enable row level security;
alter table facturacion_declarada enable row level security;
alter table gasto enable row level security;
alter table liquidacion enable row level security;
alter table liquidacion_renglon enable row level security;
alter table pago enable row level security;
alter table rendicion enable row level security;
alter table parametro enable row level security;
