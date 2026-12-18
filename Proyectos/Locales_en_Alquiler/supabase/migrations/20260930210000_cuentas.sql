-- Bloque E: cada administracion es una cuenta (un usuario de Supabase Auth) y
-- ve solo lo suyo. Todas las tablas suman `cuenta_id`; RLS deja ver y tocar
-- solo las filas de la cuenta logueada, y las claves foraneas compuestas
-- impiden que una fila apunte a datos de otra cuenta (Postgres no aplica RLS
-- al chequear una clave foranea).
--
-- Los datos que habia son de prueba y no tienen a que cuenta asignarse: la
-- primera vez se borran, y se recargan con el seed. Se puede correr dos
-- veces: la segunda no borra nada.

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'propietario' and column_name = 'cuenta_id'
  ) then
    truncate servicio_pago, servicio, pago, liquidacion_renglon, liquidacion,
      rendicion, facturacion_declarada, gasto, contrato, locatario, local,
      grupo_gastos, propietario, parametro, indice, alerta_resuelta;
  end if;
end $$;

-- 1. La columna, su indice y la politica, en las 16 tablas. Con una sesion,
--    el insert completa `cuenta_id` solo.
do $$
declare
  t text;
begin
  foreach t in array array[
    'propietario', 'grupo_gastos', 'local', 'locatario', 'contrato',
    'facturacion_declarada', 'gasto', 'liquidacion', 'liquidacion_renglon',
    'pago', 'rendicion', 'parametro', 'alerta_resuelta', 'indice',
    'servicio', 'servicio_pago'
  ] loop
    execute format(
      'alter table %I add column if not exists cuenta_id uuid not null '
      'default auth.uid() references auth.users (id) on delete cascade', t);
    execute format('create index if not exists %I on %I (cuenta_id)', t || '_cuenta_id_idx', t);
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "solo lo de la cuenta" on %I', t);
    execute format(
      'create policy "solo lo de la cuenta" on %I for all to authenticated '
      'using (cuenta_id = (select auth.uid())) '
      'with check (cuenta_id = (select auth.uid()))', t);
  end loop;
end $$;

-- 2. Fuera las claves foraneas simples (vuelven compuestas en el paso 4).
alter table grupo_gastos drop constraint if exists grupo_gastos_propietario_id_fkey;
alter table local drop constraint if exists local_propietario_id_fkey;
alter table local drop constraint if exists local_grupo_id_fkey;
alter table contrato drop constraint if exists contrato_local_id_fkey;
alter table contrato drop constraint if exists contrato_locatario_id_fkey;
alter table facturacion_declarada drop constraint if exists facturacion_declarada_contrato_id_fkey;
alter table gasto drop constraint if exists gasto_grupo_id_fkey;
alter table liquidacion drop constraint if exists liquidacion_local_id_fkey;
alter table liquidacion drop constraint if exists liquidacion_contrato_id_fkey;
alter table liquidacion_renglon drop constraint if exists liquidacion_renglon_liquidacion_id_fkey;
alter table pago drop constraint if exists pago_liquidacion_id_fkey;
alter table rendicion drop constraint if exists rendicion_propietario_id_fkey;
alter table servicio drop constraint if exists servicio_local_id_fkey;
alter table servicio_pago drop constraint if exists servicio_pago_servicio_id_fkey;

-- 3. Lo que las compuestas necesitan del otro lado: (id, cuenta_id) unico.
do $$
declare
  t text;
begin
  foreach t in array array[
    'propietario', 'grupo_gastos', 'local', 'locatario', 'contrato', 'liquidacion', 'servicio'
  ] loop
    execute format('alter table %I drop constraint if exists %I', t, t || '_id_cuenta_key');
    execute format('alter table %I add constraint %I unique (id, cuenta_id)', t, t || '_id_cuenta_key');
  end loop;
end $$;

-- 4. Las compuestas, con las mismas acciones que tenian.
alter table grupo_gastos add constraint grupo_gastos_propietario_id_fkey
  foreign key (propietario_id, cuenta_id) references propietario (id, cuenta_id) on delete cascade;
alter table local add constraint local_propietario_id_fkey
  foreign key (propietario_id, cuenta_id) references propietario (id, cuenta_id);
-- Solo grupo_id: con la lista entera, borrar el grupo dejaria cuenta_id en null.
alter table local add constraint local_grupo_id_fkey
  foreign key (grupo_id, cuenta_id) references grupo_gastos (id, cuenta_id) on delete set null (grupo_id);
alter table contrato add constraint contrato_local_id_fkey
  foreign key (local_id, cuenta_id) references local (id, cuenta_id) on delete cascade;
alter table contrato add constraint contrato_locatario_id_fkey
  foreign key (locatario_id, cuenta_id) references locatario (id, cuenta_id) on delete cascade;
alter table facturacion_declarada add constraint facturacion_declarada_contrato_id_fkey
  foreign key (contrato_id, cuenta_id) references contrato (id, cuenta_id) on delete cascade;
alter table gasto add constraint gasto_grupo_id_fkey
  foreign key (grupo_id, cuenta_id) references grupo_gastos (id, cuenta_id) on delete cascade;
alter table liquidacion add constraint liquidacion_local_id_fkey
  foreign key (local_id, cuenta_id) references local (id, cuenta_id) on delete cascade;
alter table liquidacion add constraint liquidacion_contrato_id_fkey
  foreign key (contrato_id, cuenta_id) references contrato (id, cuenta_id) on delete cascade;
alter table liquidacion_renglon add constraint liquidacion_renglon_liquidacion_id_fkey
  foreign key (liquidacion_id, cuenta_id) references liquidacion (id, cuenta_id) on delete cascade;
alter table pago add constraint pago_liquidacion_id_fkey
  foreign key (liquidacion_id, cuenta_id) references liquidacion (id, cuenta_id) on delete cascade;
alter table rendicion add constraint rendicion_propietario_id_fkey
  foreign key (propietario_id, cuenta_id) references propietario (id, cuenta_id) on delete cascade;
alter table servicio add constraint servicio_local_id_fkey
  foreign key (local_id, cuenta_id) references local (id, cuenta_id) on delete cascade;
alter table servicio_pago add constraint servicio_pago_servicio_id_fkey
  foreign key (servicio_id, cuenta_id) references servicio (id, cuenta_id) on delete cascade;

-- 5. Lo que era unico en toda la base pasa a serlo dentro de cada cuenta:
--    las dos pueden tener un "L-01", su IPC de cada mes y su base de comision.
alter table local drop constraint if exists local_codigo_key;
alter table local drop constraint if exists local_cuenta_codigo_key;
alter table local add constraint local_cuenta_codigo_key unique (cuenta_id, codigo);

alter table indice drop constraint if exists indice_pkey;
alter table indice add constraint indice_pkey primary key (cuenta_id, tipo, periodo);

alter table parametro drop constraint if exists parametro_pkey;
alter table parametro add constraint parametro_pkey primary key (cuenta_id, clave);

alter table alerta_resuelta drop constraint if exists alerta_resuelta_pkey;
alter table alerta_resuelta add constraint alerta_resuelta_pkey primary key (cuenta_id, clave);
