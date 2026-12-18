-- Avisos del Inicio marcados como resueltos.
--
-- Los avisos no se guardan: se calculan cada vez a partir de los datos. Aca
-- solo queda la clave de los que alguien marco como resueltos, con la fecha y
-- una nota ("lo llame, paga el viernes"). Reabrir un aviso es borrar su fila.
--
-- En la nube: pegar en Supabase > SQL Editor antes de desplegar.

create table if not exists alerta_resuelta (
  clave text primary key,
  resuelta_el timestamptz not null default now(),
  nota text not null default ''
);

-- Igual que el resto: RLS activado y SIN politicas.
alter table alerta_resuelta enable row level security;
