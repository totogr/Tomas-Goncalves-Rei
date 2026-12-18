-- Bloque J: arreglos de una propiedad. Si lo pago el inquilino, se le
-- descuenta del alquiler de un mes (renglon "arreglo"); si lo pago la
-- administracion, se descuenta de la rendicion del dueño de ese mes.
create table if not exists arreglo (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  local_id uuid not null,
  contrato_id uuid,
  fecha date not null,
  descripcion text not null check (length(trim(descripcion)) > 0),
  monto numeric not null check (monto > 0),
  pagado_por text not null check (pagado_por in ('inquilino', 'administracion')),
  periodo text not null check (periodo ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  check (pagado_por = 'administracion' or contrato_id is not null),
  unique (id, cuenta_id),
  foreign key (local_id, cuenta_id) references local (id, cuenta_id) on delete cascade,
  foreign key (contrato_id, cuenta_id) references contrato (id, cuenta_id) on delete cascade
);
create index if not exists arreglo_periodo_idx on arreglo (cuenta_id, periodo);

alter table arreglo enable row level security;
drop policy if exists "solo lo de la cuenta" on arreglo;
create policy "solo lo de la cuenta" on arreglo for all to authenticated
  using (cuenta_id = (select auth.uid()))
  with check (cuenta_id = (select auth.uid()));

alter table liquidacion_renglon drop constraint if exists liquidacion_renglon_tipo_check;
alter table liquidacion_renglon add constraint liquidacion_renglon_tipo_check
  check (tipo in ('alquiler', 'variable', 'gastos_comunes', 'mora', 'mora_perdonada', 'arreglo'));
