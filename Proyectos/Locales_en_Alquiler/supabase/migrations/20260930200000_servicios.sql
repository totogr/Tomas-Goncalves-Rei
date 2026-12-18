-- Bloque D: servicios y expensas que el inquilino paga directo. El
-- administrador no los cobra ni los reparte: solo marca, cada mes, si el
-- inquilino trajo el comprobante. "Pendiente" y "debe" no se guardan: se
-- deducen del vencimiento del alquiler. Se puede correr dos veces.

create table if not exists servicio (
  id uuid primary key default gen_random_uuid(),
  local_id uuid not null references local (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 40),
  -- "todos": mensual. "pares" / "impares": bimestral, vence en esos meses.
  meses text not null default 'todos' check (meses in ('todos', 'pares', 'impares')),
  -- Se controla desde `desde` (inclusive) hasta `hasta` (exclusive). Dejar de
  -- controlarlo pone `hasta`: lo ya marcado sigue en los meses anteriores.
  desde text not null check (desde ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  hasta text check (hasta ~ '^\d{4}-(0[1-9]|1[0-2])$')
);

create table if not exists servicio_pago (
  servicio_id uuid not null references servicio (id) on delete cascade,
  periodo text not null check (periodo ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  fecha date not null,
  primary key (servicio_id, periodo)
);

-- Igual que el resto: solo el servidor las lee y las escribe.
alter table servicio enable row level security;
alter table servicio_pago enable row level security;
