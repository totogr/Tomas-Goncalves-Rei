-- Un recibo por cada pago, con un numero correlativo por cuenta que no se
-- repite. Antes el recibo era por liquidacion y se numeraba "2026-09 · D-02",
-- que se repetia si la propiedad tenia dos contratos en el mes.

alter table pago add column if not exists numero int;

-- Los pagos que ya existen se numeran por fecha de pago.
update pago p
set numero = n.numero
from (
  select id, row_number() over (partition by cuenta_id order by fecha, id) as numero
  from pago
) n
where p.id = n.id;

alter table pago alter column numero set not null;
alter table pago add constraint pago_cuenta_numero_key unique (cuenta_id, numero);

-- El numero lo pone la base: el siguiente de la cuenta. `cuenta_id` ya viene
-- con su default (auth.uid()), que se aplica antes que este trigger. El lock
-- por cuenta evita que dos pagos simultaneos saquen el mismo numero.
create or replace function numerar_pago() returns trigger
language plpgsql
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.cuenta_id::text));
  select coalesce(max(numero), 0) + 1 into new.numero
  from pago
  where cuenta_id = new.cuenta_id;
  return new;
end;
$$;

drop trigger if exists pago_numero on pago;
create trigger pago_numero
before insert on pago
for each row execute function numerar_pago();
