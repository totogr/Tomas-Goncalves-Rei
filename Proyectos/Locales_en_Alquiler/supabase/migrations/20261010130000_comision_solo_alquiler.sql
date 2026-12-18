-- Desde la v3 la comision es solo sobre el alquiler y la parte variable: las
-- expensas y la mora no comisionan (D2, E2). Las cuentas que ya existen la
-- aplican desde el mes en que corre esta migracion, asi los meses ya rendidos
-- no cambian. Las cuentas nuevas no tienen el parametro y la aplican siempre.
insert into parametro (cuenta_id, clave, valor)
select u.id,
       'comision_solo_alquiler_desde',
       to_char(now() at time zone 'America/Argentina/Buenos_Aires', 'YYYY-MM')
from auth.users u
on conflict (cuenta_id, clave) do nothing;
