-- Aislamiento entre cuentas: lo prueba la base, no las pantallas. Corre sobre
-- los datos de ejemplo (`npm run db:reset`) con `npm run db:test`, dentro de
-- una transaccion que se deshace al final.
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

-- Una liquidacion de la inmobiliaria, leida antes de entrar como la galeria:
-- despues ya no se puede ver.
select set_config(
  'prueba.liquidacion_ajena',
  (select id::text from liquidacion
   where cuenta_id = 'a0000000-0000-4000-8000-000000000002' limit 1),
  true);

select set_config(
  'prueba.local_ajeno',
  (select id::text from local where cuenta_id = 'a0000000-0000-4000-8000-000000000002' limit 1),
  true);
select set_config(
  'prueba.contrato_ajeno',
  (select id::text from contrato where cuenta_id = 'a0000000-0000-4000-8000-000000000002' limit 1),
  true);

-- Entra como la galeria.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',
  true);

select is((select count(*)::int from local), 5, 'la galeria ve sus cinco propiedades');
select is(
  (select count(*)::int from local where codigo like 'D-%' or codigo like 'P-%'), 0,
  'no ve las propiedades de la inmobiliaria');
select is(
  (select count(*)::int from locatario where cuenta_id <> 'a0000000-0000-4000-8000-000000000001'), 0,
  'no ve inquilinos de otra cuenta');
select is(
  (select count(*)::int from liquidacion where cuenta_id <> 'a0000000-0000-4000-8000-000000000001'), 0,
  'no ve liquidaciones de otra cuenta');
select ok((select count(*) from liquidacion) > 0, 've sus liquidaciones');

select throws_ok(
  $$ insert into pago (liquidacion_id, fecha, monto)
     values (current_setting('prueba.liquidacion_ajena')::uuid, current_date, 1) $$,
  '23503', null,
  'no puede registrar un pago contra una liquidacion de otra cuenta');
select throws_ok(
  $$ insert into locatario (cuenta_id, razon_social)
     values ('a0000000-0000-4000-8000-000000000002', 'Intruso S.A.') $$,
  '42501', null,
  'no puede cargar datos a nombre de otra cuenta');
select results_eq(
  $$ with tocadas as (
       update local set descripcion = 'tocada'
       where cuenta_id = 'a0000000-0000-4000-8000-000000000002' returning 1)
     select count(*)::int from tocadas $$,
  $$ values (0) $$,
  'no puede modificar propiedades de otra cuenta');
select results_eq(
  $$ with borrados as (
       delete from contrato
       where cuenta_id = 'a0000000-0000-4000-8000-000000000002' returning 1)
     select count(*)::int from borrados $$,
  $$ values (0) $$,
  'no puede borrar contratos de otra cuenta');

-- Cada cuenta numera sus recibos (uno por pago) desde 1, sin repetir.
select is((select min(numero)::int from pago), 1, 'la galeria numera sus recibos desde 1');
select is(
  (select count(distinct numero)::int from pago), (select count(*)::int from pago),
  'ningun recibo de la galeria repite numero');
select set_config('prueba.siguiente', (select (max(numero) + 1)::text from pago), true);
select results_eq(
  $$ with nuevo as (
       insert into pago (liquidacion_id, fecha, monto)
       select id, current_date, 1 from liquidacion limit 1
       returning numero)
     select numero from nuevo $$,
  $$ select current_setting('prueba.siguiente')::int $$,
  'el pago nuevo toma el numero siguiente de su cuenta');

-- Los perdones de mora y la rendicion de cada pago son de la cuenta.
select is(
  (select count(*)::int from mora_perdonada where cuenta_id <> 'a0000000-0000-4000-8000-000000000001'), 0,
  'no ve moras perdonadas de otra cuenta');
select is(
  (select count(*)::int from pago p
   left join rendicion r on r.id = p.rendicion_id
   where p.rendicion_id is not null
     and (r.id is null or r.cuenta_id <> 'a0000000-0000-4000-8000-000000000001')), 0,
  'cada pago rendido apunta a una rendicion que la galeria ve');

-- Lo mandado por WhatsApp o mail es de la cuenta.
select throws_ok(
  $$ insert into mensaje_mandado (cuenta_id, clave, canal)
     values ('a0000000-0000-4000-8000-000000000002', 'deuda:x', 'whatsapp') $$,
  '42501', null,
  'no puede anotar un mensaje a nombre de otra cuenta');
select throws_ok(
  $$ insert into mensaje_mandado (clave, canal) values ('deuda:x', 'sms') $$,
  '23514', null,
  'el canal es whatsapp o mail');

-- Arreglos y salidas: siempre contra datos de la propia cuenta.
select throws_ok(
  $$ insert into arreglo (local_id, fecha, descripcion, monto, pagado_por, periodo)
     values (current_setting('prueba.local_ajeno')::uuid, current_date, 'x', 1, 'administracion', '2026-10') $$,
  '23503', null,
  'no puede cargar un arreglo en una propiedad de otra cuenta');
select throws_ok(
  $$ insert into arreglo (local_id, fecha, descripcion, monto, pagado_por, periodo)
     values ((select id from local limit 1), current_date, 'x', 1, 'inquilino', '2026-10') $$,
  '23514', null,
  'un arreglo que pago el inquilino lleva su contrato');
select throws_ok(
  $$ insert into salida (contrato_id, fecha, deposito, deuda_cubierta, retenido, devuelto, medio_devolucion)
     values (current_setting('prueba.contrato_ajeno')::uuid, current_date, 1, 0, 0, 1, 'efectivo') $$,
  '23503', null,
  'no puede liquidar la salida de un contrato de otra cuenta');

-- Sin sesion.
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((select count(*)::int from local), 0, 'sin sesion no se ve nada');

select * from finish();
rollback;
