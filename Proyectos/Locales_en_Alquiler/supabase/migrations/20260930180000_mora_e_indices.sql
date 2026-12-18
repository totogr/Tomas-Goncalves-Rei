-- Bloque C: cada contrato elige su mora y como se actualiza.
--
-- La mora deja de ser un parametro global: los contratos que ya existen quedan
-- en "mensual" con la tasa que habia en Parametros, asi ningun importe cambia.
-- Los indices (IPC, ICL) se cargan a mano mes a mes.
-- Se puede correr dos veces: en la segunda el parametro ya no esta.

alter table contrato
  add column if not exists mora_tipo text not null default 'mensual'
    check (mora_tipo in ('ninguna', 'mensual', 'diaria')),
  add column if not exists mora_tasa numeric not null default 0.05
    check (mora_tasa >= 0 and mora_tasa <= 1),
  add column if not exists actualizacion_tipo text not null default 'fijo'
    check (actualizacion_tipo in ('fijo', 'ipc', 'icl'));

update contrato c
set mora_tasa = p.valor::numeric
from parametro p
where p.clave = 'mora_tasa_mensual';

delete from parametro where clave = 'mora_tasa_mensual';

create table if not exists indice (
  tipo text not null check (tipo in ('ipc', 'icl')),
  periodo text not null check (periodo ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  valor numeric not null check (valor > 0),
  primary key (tipo, periodo)
);

-- Igual que el resto: solo el servidor la lee y la escribe.
alter table indice enable row level security;
