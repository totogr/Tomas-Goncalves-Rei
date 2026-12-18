-- Bloque J: el deposito en garantia del contrato y su liquidacion de salida.
-- Supuestos (entrevista 3): en pesos, se devuelve el mismo monto, lo guarda la
-- administracion (S2, S3).
alter table contrato add column if not exists deposito_monto numeric not null default 0;
alter table contrato drop constraint if exists contrato_deposito_monto_check;
alter table contrato add constraint contrato_deposito_monto_check check (deposito_monto >= 0);
alter table contrato add column if not exists deposito_recibido_el date;

create table if not exists salida (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contrato_id uuid not null,
  fecha date not null,
  deposito numeric not null,
  deuda_cubierta numeric not null,
  retenido numeric not null,
  devuelto numeric not null,
  medio_devolucion text not null,
  unique (cuenta_id, contrato_id),
  unique (id, cuenta_id),
  foreign key (contrato_id, cuenta_id) references contrato (id, cuenta_id) on delete cascade
);

create table if not exists salida_descuento (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  salida_id uuid not null,
  concepto text not null check (length(trim(concepto)) > 0),
  monto numeric not null check (monto > 0),
  foreign key (salida_id, cuenta_id) references salida (id, cuenta_id) on delete cascade
);

do $$
declare
  t text;
begin
  foreach t in array array['salida', 'salida_descuento'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "solo lo de la cuenta" on %I', t);
    execute format(
      'create policy "solo lo de la cuenta" on %I for all to authenticated '
      'using (cuenta_id = (select auth.uid())) '
      'with check (cuenta_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Los cobros que hizo el deposito: se borran con la salida.
alter table pago add column if not exists salida_id uuid;
alter table pago drop constraint if exists pago_salida_fk;
alter table pago add constraint pago_salida_fk
  foreign key (salida_id, cuenta_id) references salida (id, cuenta_id) on delete cascade;

-- La rendicion pagada congela tambien los arreglos y lo retenido.
alter table rendicion add column if not exists arreglos numeric not null default 0;
alter table rendicion add column if not exists retenido_deposito numeric not null default 0;
