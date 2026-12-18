-- Una fila de rendicion es ahora una rendicion PAGADA al dueño: sus numeros
-- congelados, la fecha y el medio del pago. Cada pago guarda en que rendicion
-- se le entrego al dueño; null es que todavia no se le rindio.

-- Lo guardado con "Registrar rendicion" (v2) no era un pago: se descarta.
delete from rendicion;

alter table rendicion add column if not exists pagada_el date not null;
alter table rendicion add column if not exists medio text not null;
alter table rendicion add column if not exists cobrado_meses_anteriores numeric not null default 0;

alter table rendicion drop constraint if exists rendicion_id_cuenta_key;
alter table rendicion add constraint rendicion_id_cuenta_key unique (id, cuenta_id);

alter table pago add column if not exists rendicion_id uuid;
alter table pago drop constraint if exists pago_rendicion_fk;
-- Deshacer la rendicion (borrar la fila) deja sus pagos otra vez sin rendir.
alter table pago add constraint pago_rendicion_fk
  foreign key (rendicion_id, cuenta_id) references rendicion (id, cuenta_id)
  on delete set null (rendicion_id);
create index if not exists pago_rendicion_id_idx on pago (rendicion_id);
