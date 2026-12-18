-- Perdonar la mora de una liquidacion, con una nota. Se guarda por contrato y
-- mes, aparte de la liquidacion, para que volver a cerrar el mes no la pierda.
create table if not exists mora_perdonada (
  cuenta_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contrato_id uuid not null,
  periodo text not null check (periodo ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  nota text not null check (length(trim(nota)) > 0),
  perdonada_el timestamptz not null default now(),
  primary key (cuenta_id, contrato_id, periodo),
  foreign key (contrato_id, cuenta_id) references contrato (id, cuenta_id) on delete cascade
);

alter table mora_perdonada enable row level security;
drop policy if exists "solo lo de la cuenta" on mora_perdonada;
create policy "solo lo de la cuenta" on mora_perdonada for all to authenticated
  using (cuenta_id = (select auth.uid()))
  with check (cuenta_id = (select auth.uid()));

-- El renglon que descuenta la mora perdonada.
alter table liquidacion_renglon drop constraint if exists liquidacion_renglon_tipo_check;
alter table liquidacion_renglon add constraint liquidacion_renglon_tipo_check
  check (tipo in ('alquiler', 'variable', 'gastos_comunes', 'mora', 'mora_perdonada'));
