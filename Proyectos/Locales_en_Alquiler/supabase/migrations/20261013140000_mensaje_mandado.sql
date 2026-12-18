-- Bloque K: cada vez que se toca WhatsApp o Mail para mandar un mensaje queda
-- anotado. El sistema no sabe si de verdad se envio: anota que se abrio.
--
-- Sin claves foraneas: la clave dice de que es (liquidacion:<id>, deuda:<id>,
-- aumento:<contrato>:<mes>...). Si eso se borra al volver a cerrar un mes, la
-- fila queda suelta y no molesta. Se guardan todos los envios; en pantalla se
-- muestra el ultimo de cada clave.
create table if not exists mensaje_mandado (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  clave text not null,
  canal text not null check (canal in ('whatsapp', 'mail')),
  mandado_el timestamptz not null default now()
);

create index if not exists mensaje_mandado_clave_idx
  on mensaje_mandado (cuenta_id, clave, mandado_el desc);

alter table mensaje_mandado enable row level security;
drop policy if exists "solo lo de la cuenta" on mensaje_mandado;
create policy "solo lo de la cuenta" on mensaje_mandado for all to authenticated
  using (cuenta_id = (select auth.uid()))
  with check (cuenta_id = (select auth.uid()));
