-- Propietarios, y gastos comunes por grupo de propiedades.
--
-- Hasta ahora todo era de un solo dueno: la comision y el reparto de gastos
-- eran parametros globales, y los gastos se repartian entre todos los locales.
-- Ahora cada propiedad es de un propietario, con su comision, y los gastos son
-- de un grupo de propiedades que los comparten (una galeria, un edificio).
-- Una propiedad esta en un grupo o en ninguno.
--
-- Los datos que ya existen pasan a un propietario "Dueno de la galeria" con un
-- grupo "Galeria": no se pierde nada y los importes no cambian.
--
-- En la nube: pegar en Supabase > SQL Editor DESPUES de la migracion del
-- bloque A y JUNTO con el deploy de la v2.

create table if not exists propietario (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  cuit text not null default '',
  email text not null default '',
  telefono text not null default '',
  comision_porcentaje numeric not null default 0
    check (comision_porcentaje >= 0 and comision_porcentaje <= 1)
);

create table if not exists grupo_gastos (
  id uuid primary key default gen_random_uuid(),
  propietario_id uuid not null references propietario(id) on delete cascade,
  nombre text not null,
  criterio_prorrateo text not null default 'coeficiente'
    check (criterio_prorrateo in ('coeficiente', 'partes_iguales', 'superficie'))
);

alter table local
  add column if not exists propietario_id uuid references propietario(id),
  add column if not exists grupo_id uuid references grupo_gastos(id) on delete set null,
  add column if not exists tipo text not null default 'local'
    check (tipo in ('local', 'depto', 'casa', 'ph')),
  add column if not exists direccion text not null default '';

alter table gasto
  add column if not exists grupo_id uuid references grupo_gastos(id) on delete cascade;

alter table rendicion
  add column if not exists propietario_id uuid references propietario(id) on delete cascade;

-- Lo que ya existe pasa a un propietario y un grupo, con los parametros de hoy.
do $$
declare
  p uuid;
  g uuid;
begin
  if exists (select 1 from local where propietario_id is null) then
    insert into propietario (nombre, comision_porcentaje)
    values (
      'Dueño de la galería',
      coalesce((select valor::numeric from parametro where clave = 'comision_porcentaje'), 0.08)
    )
    returning id into p;

    insert into grupo_gastos (propietario_id, nombre, criterio_prorrateo)
    values (
      p,
      'Galería',
      coalesce((select valor from parametro where clave = 'criterio_prorrateo_gastos'), 'coeficiente')
    )
    returning id into g;

    update local set propietario_id = p, grupo_id = g where propietario_id is null;
    update gasto set grupo_id = g where grupo_id is null;
    update rendicion set propietario_id = p where propietario_id is null;
  end if;
end $$;

alter table local alter column propietario_id set not null;
alter table gasto alter column grupo_id set not null;
alter table rendicion alter column propietario_id set not null;

alter table rendicion drop constraint if exists rendicion_periodo_key;
alter table rendicion drop constraint if exists rendicion_propietario_periodo_key;
alter table rendicion add constraint rendicion_propietario_periodo_key
  unique (propietario_id, periodo);

-- Pasaron al propietario y al grupo. La de vacantes nunca se uso en el calculo.
delete from parametro
where clave in ('comision_porcentaje', 'criterio_prorrateo_gastos', 'gastos_vacantes_a_cargo_de');

create index if not exists local_propietario_idx on local (propietario_id);
create index if not exists local_grupo_idx on local (grupo_id);
create index if not exists gasto_grupo_idx on gasto (grupo_id);
create index if not exists grupo_gastos_propietario_idx on grupo_gastos (propietario_id);

-- Como el resto: RLS activado y sin politicas. Solo entra el servidor.
alter table propietario enable row level security;
alter table grupo_gastos enable row level security;
