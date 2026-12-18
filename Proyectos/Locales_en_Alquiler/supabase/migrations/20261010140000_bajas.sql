-- Dar de baja un propietario o una propiedad sin borrar nada: con fecha, deja
-- de aparecer en las listas y en los meses posteriores, y sigue en su historia
-- y en los meses anteriores. null = activo.
alter table propietario add column if not exists dado_de_baja_el date;
alter table local add column if not exists dado_de_baja_el date;
