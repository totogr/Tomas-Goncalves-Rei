-- Datos de ejemplo: los dos casos del sistema, con fechas relativas a hoy.
--
-- Todo se calcula desde el MES ACTUAL (M), con la hora argentina. Los seis
-- meses anteriores los cierra, cobra y rinde `npm run db:demo`; el actual queda
-- abierto para cerrarlo en vivo. Asi la demo nunca queda vieja.
--
-- CASO G. — "Galeria Centro S.A." (comision 8%), un grupo "Galeria":
--   L-01  semestral 15%, AJUSTA EN M (se ve en el cierre en vivo). Paga en fecha.
--   L-02  trimestral 8%. BAJA el 18 de M-1 (pactado hasta el fin de M+9):
--         prorrateo en un mes cerrado y "dado de baja" en la lista de contratos.
--   L-03  anual 40%, ajusto en M-1 (el salto grande). Variable 5%: declaro
--         M-6 a M-1 y NO declaro M (el aviso sale en el cierre en vivo).
--   L-04  sin actualizacion, el mas caro. Paga a medias: la deuda crece.
--   L-05  libre, para el alta en vivo.
--
-- CASO E. — inmobiliaria:
--   "Marta Rios" (comision 5%), tres deptos en dos edificios:
--     D-01  grupo "Edificio Rivadavia 2450". IPC trimestral desde su inicio:
--           ajusto en M-5 y M-2, y vuelve a ajustar en M+1, que pide el IPC
--           de M-1 (no esta cargado: el cierre de M+1 lo avisa). Sin mora.
--     D-02  grupo "Edificio Corrientes 1234" (otras expensas, otra limpieza).
--           Punitorio diario 0,5%: pago M-1 seis dias tarde y en efectivo,
--           y la liquidacion de M trae 6 dias de punitorio. Controla la luz
--           (bimestral) y el gas: el gas de M-1 no trajo el comprobante, con
--           el alquiler pagado: "debe" en el gas.
--     D-03  sin grupo: no ve nada de gastos. Del 16 de M-23 al 15 de M+1:
--           siempre vence dentro de los 60 dias del aviso, para renovarlo.
--           Controla expensas y ABL, al dia.
--   "Jorge Perez" (comision 3%), sin grupos:
--     D-04  ICL anual desde su inicio (M-12): ajusta en M. Punitorio diario
--           0,5%: no pago M-1, y la liquidacion de M cobra esos dias.
--     P-01  PH cuyo contrato termino al fin de M-2 al cumplirse el plazo:
--           "finalizado" en la lista de contratos.
--           Dejo un deposito de $300.000 sin liquidar: aviso de salida.
--
-- Indices IPC e ICL de M-30 a M-2, con una suba fija por mes.
--
-- CUENTAS: cada caso es una cuenta, con contraseña demo1234:
--   "galeria"       el caso G.
--   "inmobiliaria"  el caso E.
-- Cada una ve solo lo suyo (RLS). El seed borra y vuelve a crear solo estas
-- dos: las cuentas registradas desde la app no se tocan.

-- Fechas relativas al mes actual. Se borran al final.
create or replace function _mes(n int) returns date language sql as $$
  select (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires')
          + make_interval(months => n))::date
$$;
create or replace function _periodo(n int) returns text language sql as $$
  select to_char(_mes(n), 'YYYY-MM')
$$;
create or replace function _mes_num(n int) returns int language sql as $$
  select extract(month from _mes(n))::int
$$;

-- De que cuenta es cada fila. El seed corre sin sesion: auth.uid() es null y
-- cada insert pone cuenta_id a mano.
create or replace function _cuenta(usuario text) returns uuid language sql as $$
  select case usuario
    when 'galeria' then 'a0000000-0000-4000-8000-000000000001'::uuid
    when 'inmobiliaria' then 'a0000000-0000-4000-8000-000000000002'::uuid
  end
$$;

-- El seed corre como postgres y RLS no lo filtra: cada busqueda por nombre o
-- codigo se limita a las cuentas de ejemplo, para no tocar un "L-01" que haya
-- cargado otra cuenta.
create or replace function _de_ejemplo(cuenta uuid) returns boolean language sql as $$
  select cuenta in (_cuenta('galeria'), _cuenta('inmobiliaria'))
$$;

-- Borrar las cuentas de ejemplo borra en cascada todos sus datos.
delete from auth.users where id in (_cuenta('galeria'), _cuenta('inmobiliaria'));

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000', _cuenta(u), 'authenticated', 'authenticated',
  u || '@cuentas.invalid', extensions.crypt('demo1234', extensions.gen_salt('bf')), now(),
  now(), now(), '{"provider":"email","providers":["email"]}', '{}',
  '', '', '', ''
from unnest(array['galeria', 'inmobiliaria']) as u;

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), _cuenta(u), _cuenta(u)::text,
  jsonb_build_object('sub', _cuenta(u)::text, 'email', u || '@cuentas.invalid', 'email_verified', true),
  'email', now(), now(), now()
from unnest(array['galeria', 'inmobiliaria']) as u;

-- La base de la comision, en cada cuenta. La mora va en cada contrato.
insert into parametro (cuenta_id, clave, valor)
select _cuenta(u), 'base_comision', 'cobrado'
from unnest(array['galeria', 'inmobiliaria']) as u;

-- Indices de M-30 a M-2: IPC sube 2,5% por mes e ICL 2,2%. El de M-1 no esta:
-- el INDEC todavia no lo publico, y asi el cierre de M+1 pide cargarlo.
-- La misma serie en las dos cuentas: cada una carga los suyos.
insert into indice (cuenta_id, tipo, periodo, valor)
select _cuenta(u), 'ipc', _periodo(n), round(8000 * power(1.025, n + 30), 2)
from generate_series(-30, -2) as n, unnest(array['galeria', 'inmobiliaria']) as u
union all
select _cuenta(u), 'icl', _periodo(n), round(20 * power(1.022, n + 30), 2)
from generate_series(-30, -2) as n, unnest(array['galeria', 'inmobiliaria']) as u;

insert into propietario (cuenta_id, nombre, cuit, email, telefono, comision_porcentaje) values
  (_cuenta('galeria'),      'Galería Centro S.A.', '30-71234567-8', 'administracion@galeriacentro-ejemplo.com', '11-4300-1200', 0.08),
  (_cuenta('inmobiliaria'), 'Marta Ríos',          '27-20345678-3', 'marta.rios@ejemplo.com',                   '11-5123-4567', 0.05),
  (_cuenta('inmobiliaria'), 'Jorge Pérez',         '20-18234567-9', 'jorge.perez@ejemplo.com',                  '11-5987-6543', 0.03);

insert into grupo_gastos (cuenta_id, propietario_id, nombre, criterio_prorrateo)
select p.cuenta_id, p.id, g.nombre, g.criterio
from (values
  ('Galería Centro S.A.', 'Galería',                  'coeficiente'),
  ('Marta Ríos',          'Edificio Rivadavia 2450',  'partes_iguales'),
  ('Marta Ríos',          'Edificio Corrientes 1234', 'partes_iguales')
) as g(propietario, nombre, criterio)
join propietario p on p.nombre = g.propietario and _de_ejemplo(p.cuenta_id);

-- ---------------------------------------------------------------------------
-- Tabla de carga: propiedad, inquilino y contrato en la misma fila, para que
-- cada una se lea de un vistazo. Se borra al final.
-- ---------------------------------------------------------------------------
drop table if exists _carga;
create table _carga (
  codigo        text primary key,
  propietario   text not null,
  grupo         text,
  tipo          text not null,
  direccion     text not null,
  descripcion   text not null,
  superficie    numeric not null,
  razon_social  text,
  cuit          text,
  telefono      text,
  inicio        date,
  fin           date,
  fin_pactada   date,
  base          numeric,
  periodicidad  int,
  pct           numeric,
  ancla         int,
  variable      boolean,
  pct_fact      numeric,
  dia_venc      int,
  act_tipo      text,
  mora_tipo     text,
  mora_tasa     numeric
);

insert into _carga values
  ('L-01', 'Galería Centro S.A.', 'Galería', 'local', 'Av. Santa Fe 1850, local 1', 'Panadería', 42,
   'La Espiga S.R.L.', '30-70000001-2', '11-4001-0137',
   _mes(-21), _mes(27) - 1, null, 265000, 6, 0.15, _mes_num(0), false, 0, 10, 'fijo', 'mensual', 0.05),
  ('L-02', 'Galería Centro S.A.', 'Galería', 'local', 'Av. Santa Fe 1850, local 2', 'Farmacia', 38,
   'Farmacia del Centro S.A.', '30-70000002-3', '11-4002-0274',
   _mes(-20), _mes(-1) + 17, _mes(10) - 1, 240000, 3, 0.08, _mes_num(-2), false, 0, 5, 'fijo', 'mensual', 0.05),
  ('L-03', 'Galería Centro S.A.', 'Galería', 'local', 'Av. Santa Fe 1850, local 3', 'Gastronomía', 55,
   'Pizzería Nápoli S.R.L.', '30-70000003-4', '11-4003-0411',
   _mes(-13), _mes(17) - 1, null, 310000, 12, 0.40, _mes_num(-1), true, 0.05, 15, 'fijo', 'mensual', 0.05),
  ('L-04', 'Galería Centro S.A.', 'Galería', 'local', 'Av. Santa Fe 1850, local 4', 'Electrónica', 60,
   'Chip Technology S.A.', '30-70000004-5', '11-4004-0548',
   _mes(-10), _mes(26) - 1, null, 420000, 0, 0, 1, false, 0, 10, 'fijo', 'mensual', 0.05),
  ('L-05', 'Galería Centro S.A.', 'Galería', 'local', 'Av. Santa Fe 1850, local 5', 'Disponible', 25,
   null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null),
  ('D-01', 'Marta Ríos', 'Edificio Rivadavia 2450', 'depto', 'Av. Rivadavia 2450 3°B', '2 ambientes', 48,
   'Lucía Fernández', '27-31456789-4', '11-5101-2233',
   _mes(-8), _mes(28) - 1, null, 420000, 3, 0, _mes_num(-8), false, 0, 10, 'ipc', 'ninguna', 0),
  ('D-02', 'Marta Ríos', 'Edificio Corrientes 1234', 'depto', 'Av. Corrientes 1234 5°A', '3 ambientes', 52,
   'Martín Gómez', '20-29876543-1', '11-5102-3344',
   _mes(-14), _mes(22) - 1, null, 380000, 6, 0.20, _mes_num(-3), false, 0, 5, 'fijo', 'diaria', 0.005),
  ('D-03', 'Marta Ríos', null, 'depto', 'Av. Rivadavia 5100 2°C', 'Monoambiente', 40,
   'Sofía Acosta', '27-35123456-7', '11-5103-4455',
   _mes(-23) + 15, _mes(1) + 14, null, 350000, 4, 0.12, _mes_num(-23), false, 0, 10, 'fijo', 'mensual', 0.05),
  ('D-04', 'Jorge Pérez', null, 'depto', 'Billinghurst 980 1°A', '2 ambientes', 45,
   'Pablo Medina', '20-33222111-5', '11-5104-5566',
   _mes(-12), _mes(24) - 1, null, 400000, 12, 0, _mes_num(-12), false, 0, 10, 'icl', 'diaria', 0.005),
  ('P-01', 'Jorge Pérez', null, 'ph', 'Humahuaca 3456 PH 2', 'PH 3 ambientes con patio', 70,
   'Carolina Suárez', '27-28999888-0', '11-5105-6677',
   _mes(-26), _mes(-1) - 1, null, 300000, 6, 0.15, _mes_num(-8), false, 0, 10, 'fijo', 'mensual', 0.05);

insert into local (cuenta_id, codigo, descripcion, superficie_m2, coeficiente_gastos,
                   propietario_id, grupo_id, tipo, direccion)
select p.cuenta_id, c.codigo, c.descripcion, c.superficie, 0, p.id, g.id, c.tipo, c.direccion
from _carga c
join propietario p on p.nombre = c.propietario and _de_ejemplo(p.cuenta_id)
left join grupo_gastos g on g.nombre = c.grupo and g.propietario_id = p.id;

-- El coeficiente sale de la superficie, dentro de cada grupo: los de un grupo
-- suman 1. Redondear a seis decimales deja una migaja, que se le carga a la
-- propiedad mas grande del grupo para que la suma de exactamente 1.
update local l
set coeficiente_gastos = round(l.superficie_m2 / t.total, 6)
from (
  select grupo_id, sum(superficie_m2) as total
  from local where grupo_id is not null and _de_ejemplo(cuenta_id) group by grupo_id
) t
where l.grupo_id = t.grupo_id;

update local l
set coeficiente_gastos = l.coeficiente_gastos + (1 - s.suma)
from (
  select grupo_id, sum(coeficiente_gastos) as suma
  from local where grupo_id is not null and _de_ejemplo(cuenta_id) group by grupo_id
) s
where l.grupo_id = s.grupo_id
  and l.id = (
    select x.id from local x
    where x.grupo_id = s.grupo_id
    order by x.superficie_m2 desc, x.codigo
    limit 1
  );

insert into locatario (cuenta_id, razon_social, cuit, email, telefono)
select p.cuenta_id, c.razon_social, c.cuit,
       lower(replace(c.codigo, '-', '')) || '@inquilino-ejemplo.com',
       c.telefono
from _carga c
join propietario p on p.nombre = c.propietario and _de_ejemplo(p.cuenta_id)
where c.razon_social is not null;

insert into contrato (
  cuenta_id, local_id, locatario_id, fecha_inicio, fecha_fin, fecha_fin_pactada, alquiler_base,
  actualizacion_periodicidad_meses, actualizacion_porcentaje,
  actualizacion_mes_ancla, tiene_componente_variable,
  porcentaje_facturacion, dia_vencimiento,
  actualizacion_tipo, mora_tipo, mora_tasa
)
select
  l.cuenta_id, l.id, t.id, c.inicio, c.fin, c.fin_pactada, c.base,
  c.periodicidad, c.pct, c.ancla, c.variable, c.pct_fact, c.dia_venc,
  c.act_tipo, c.mora_tipo, c.mora_tasa
from _carga c
join local l on l.codigo = c.codigo and _de_ejemplo(l.cuenta_id)
join locatario t on t.razon_social = c.razon_social and t.cuenta_id = l.cuenta_id
where c.razon_social is not null;

-- P-01: el contrato terminado tiene deposito y falta su liquidacion de salida.
update contrato set deposito_monto = 300000, deposito_recibido_el = fecha_inicio
where local_id = (
  select id from local
  where codigo = 'P-01' and cuenta_id = 'a0000000-0000-4000-8000-000000000002'
);

drop table _carga;

-- Facturacion de L-03. El mes actual queda SIN declarar: dispara el aviso.
insert into facturacion_declarada (cuenta_id, contrato_id, periodo, monto_declarado)
select c.cuenta_id, c.id, _periodo(d.mes), d.monto
from (values
  (-6, 3600000), (-5, 3720000), (-4, 4100000),
  (-3, 3950000), (-2, 4200000), (-1, 3850000)
) as d(mes, monto)
join local l on l.codigo = 'L-03' and l.cuenta_id = _cuenta('galeria')
join contrato c on c.local_id = l.id;

-- Servicios que paga directo el inquilino y el administrador controla. La luz
-- de D-02 es bimestral en los meses de la paridad de M-1, asi le toca en M-5,
-- M-3 y M-1. La galeria y el resto no controlan servicios: no muestran nada.
insert into servicio (cuenta_id, local_id, nombre, meses, desde)
select l.cuenta_id, l.id, s.nombre, s.meses, _periodo(-6)
from (values
  ('D-02', 'Luz', case when _mes_num(-1) % 2 = 0 then 'pares' else 'impares' end),
  ('D-02', 'Gas', 'todos'),
  ('D-03', 'Expensas', 'todos'),
  ('D-03', 'ABL', 'todos')
) as s(codigo, nombre, meses)
join local l on l.codigo = s.codigo and l.cuenta_id = _cuenta('inmobiliaria');

-- Comprobantes, el 8 de cada mes. El gas de D-02 en M-1 no esta.
insert into servicio_pago (cuenta_id, servicio_id, periodo, fecha)
select s.cuenta_id, s.id, _periodo(p.mes), _mes(p.mes) + 7
from (values
  ('D-02', 'Luz', -5), ('D-02', 'Luz', -3), ('D-02', 'Luz', -1),
  ('D-02', 'Gas', -6), ('D-02', 'Gas', -5), ('D-02', 'Gas', -4),
  ('D-02', 'Gas', -3), ('D-02', 'Gas', -2),
  ('D-03', 'Expensas', -6), ('D-03', 'Expensas', -5), ('D-03', 'Expensas', -4),
  ('D-03', 'Expensas', -3), ('D-03', 'Expensas', -2), ('D-03', 'Expensas', -1),
  ('D-03', 'ABL', -6), ('D-03', 'ABL', -5), ('D-03', 'ABL', -4),
  ('D-03', 'ABL', -3), ('D-03', 'ABL', -2), ('D-03', 'ABL', -1)
) as p(codigo, nombre, mes)
join local l on l.codigo = p.codigo and l.cuenta_id = _cuenta('inmobiliaria')
join servicio s on s.local_id = l.id and s.nombre = p.nombre;

-- Gastos de cada grupo, de M-6 a M. Los dos edificios de Marta tienen
-- conceptos con el mismo nombre y montos distintos: no se mezclan.
insert into gasto (cuenta_id, grupo_id, periodo, concepto, monto, proveedor)
select g.cuenta_id, g.id, _periodo(d.mes), d.concepto, d.monto, d.proveedor
from (values
  ('Galería', -6, 'Limpieza',                105000, 'Servicios Integrales SA'),
  ('Galería', -6, 'Seguridad',               182000, 'Vigilancia Norte SRL'),
  ('Galería', -6, 'Luz espacios comunes',     61000, 'Edenor'),
  ('Galería', -6, 'Mantenimiento ascensor',   38000, 'Ascensores Puma'),
  ('Galería', -6, 'Seguro del edificio',      71000, 'La Segunda'),
  ('Galería', -5, 'Limpieza',                109000, 'Servicios Integrales SA'),
  ('Galería', -5, 'Seguridad',               182000, 'Vigilancia Norte SRL'),
  ('Galería', -5, 'Luz espacios comunes',     66000, 'Edenor'),
  ('Galería', -5, 'Mantenimiento ascensor',   38000, 'Ascensores Puma'),
  ('Galería', -5, 'Seguro del edificio',      71000, 'La Segunda'),
  ('Galería', -5, 'Fumigación trimestral',    25000, 'Plagas Cero'),
  ('Galería', -4, 'Limpieza',                112000, 'Servicios Integrales SA'),
  ('Galería', -4, 'Seguridad',               190000, 'Vigilancia Norte SRL'),
  ('Galería', -4, 'Luz espacios comunes',     58000, 'Edenor'),
  ('Galería', -4, 'Mantenimiento ascensor',   42000, 'Ascensores Puma'),
  ('Galería', -4, 'Seguro del edificio',      71000, 'La Segunda'),
  ('Galería', -4, 'Cambio de luminarias',     87000, 'Electricidad Rivas'),
  ('Galería', -3, 'Limpieza',                118000, 'Servicios Integrales SA'),
  ('Galería', -3, 'Seguridad',               198000, 'Vigilancia Norte SRL'),
  ('Galería', -3, 'Luz espacios comunes',     54000, 'Edenor'),
  ('Galería', -3, 'Mantenimiento ascensor',   42000, 'Ascensores Puma'),
  ('Galería', -3, 'Seguro del edificio',      76000, 'La Segunda'),
  ('Galería', -2, 'Limpieza',                125000, 'Servicios Integrales SA'),
  ('Galería', -2, 'Seguridad',               198000, 'Vigilancia Norte SRL'),
  ('Galería', -2, 'Luz espacios comunes',     58000, 'Edenor'),
  ('Galería', -2, 'Mantenimiento ascensor',   42000, 'Ascensores Puma'),
  ('Galería', -2, 'Seguro del edificio',      76000, 'La Segunda'),
  ('Galería', -2, 'Fumigación trimestral',    28000, 'Plagas Cero'),
  ('Galería', -1, 'Limpieza',                132000, 'Servicios Integrales SA'),
  ('Galería', -1, 'Seguridad',               198000, 'Vigilancia Norte SRL'),
  ('Galería', -1, 'Luz espacios comunes',     62000, 'Edenor'),
  ('Galería', -1, 'Mantenimiento ascensor',   42000, 'Ascensores Puma'),
  ('Galería', -1, 'Seguro del edificio',      76000, 'La Segunda'),
  ('Galería', -1, 'Reparación portón',        94000, 'Herrería López'),
  ('Galería',  0, 'Limpieza',                132000, 'Servicios Integrales SA'),
  ('Galería',  0, 'Seguridad',               209000, 'Vigilancia Norte SRL'),
  ('Galería',  0, 'Luz espacios comunes',     56000, 'Edenor'),
  ('Galería',  0, 'Mantenimiento ascensor',   42000, 'Ascensores Puma'),
  ('Galería',  0, 'Seguro del edificio',      76000, 'La Segunda'),
  ('Galería',  0, 'Pintura hall de entrada', 122000, 'Pinturerías del Sur'),
  ('Edificio Rivadavia 2450',  -6, 'Expensas',  84000, 'Consorcio Rivadavia 2450'),
  ('Edificio Rivadavia 2450',  -6, 'Limpieza',  13000, 'Limpiezas Once'),
  ('Edificio Rivadavia 2450',  -5, 'Expensas',  86000, 'Consorcio Rivadavia 2450'),
  ('Edificio Rivadavia 2450',  -5, 'Limpieza',  13000, 'Limpiezas Once'),
  ('Edificio Rivadavia 2450',  -4, 'Expensas',  89000, 'Consorcio Rivadavia 2450'),
  ('Edificio Rivadavia 2450',  -4, 'Limpieza',  14000, 'Limpiezas Once'),
  ('Edificio Rivadavia 2450',  -3, 'Expensas',  92000, 'Consorcio Rivadavia 2450'),
  ('Edificio Rivadavia 2450',  -3, 'Limpieza',  15000, 'Limpiezas Once'),
  ('Edificio Rivadavia 2450',  -2, 'Expensas',  95000, 'Consorcio Rivadavia 2450'),
  ('Edificio Rivadavia 2450',  -2, 'Limpieza',  15000, 'Limpiezas Once'),
  ('Edificio Rivadavia 2450',  -1, 'Expensas',  95000, 'Consorcio Rivadavia 2450'),
  ('Edificio Rivadavia 2450',  -1, 'Limpieza',  16000, 'Limpiezas Once'),
  ('Edificio Rivadavia 2450',   0, 'Expensas',  98000, 'Consorcio Rivadavia 2450'),
  ('Edificio Rivadavia 2450',   0, 'Limpieza',  16000, 'Limpiezas Once'),
  ('Edificio Corrientes 1234', -6, 'Expensas', 106000, 'Consorcio Corrientes 1234'),
  ('Edificio Corrientes 1234', -6, 'Limpieza',  19000, 'Brillo Total'),
  ('Edificio Corrientes 1234', -5, 'Expensas', 109000, 'Consorcio Corrientes 1234'),
  ('Edificio Corrientes 1234', -5, 'Limpieza',  19000, 'Brillo Total'),
  ('Edificio Corrientes 1234', -4, 'Expensas', 114000, 'Consorcio Corrientes 1234'),
  ('Edificio Corrientes 1234', -4, 'Limpieza',  21000, 'Brillo Total'),
  ('Edificio Corrientes 1234', -3, 'Expensas', 118000, 'Consorcio Corrientes 1234'),
  ('Edificio Corrientes 1234', -3, 'Limpieza',  22000, 'Brillo Total'),
  ('Edificio Corrientes 1234', -2, 'Expensas', 120000, 'Consorcio Corrientes 1234'),
  ('Edificio Corrientes 1234', -2, 'Limpieza',  22000, 'Brillo Total'),
  ('Edificio Corrientes 1234', -1, 'Expensas', 124000, 'Consorcio Corrientes 1234'),
  ('Edificio Corrientes 1234', -1, 'Limpieza',  23000, 'Brillo Total'),
  ('Edificio Corrientes 1234',  0, 'Expensas', 124000, 'Consorcio Corrientes 1234'),
  ('Edificio Corrientes 1234',  0, 'Limpieza',  23000, 'Brillo Total')
) as d(grupo, mes, concepto, monto, proveedor)
join grupo_gastos g on g.nombre = d.grupo and _de_ejemplo(g.cuenta_id);

drop function _de_ejemplo(uuid);
drop function _cuenta(text);
drop function _mes_num(int);
drop function _periodo(int);
drop function _mes(int);
