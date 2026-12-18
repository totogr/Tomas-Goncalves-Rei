-- Una propiedad puede tener dos liquidaciones en el mismo mes: la del contrato
-- que se va el 18 y la del que entra el 19. Lo que no se repite es el contrato.
-- Se puede correr dos veces.

alter table liquidacion drop constraint if exists liquidacion_local_id_periodo_key;
alter table liquidacion drop constraint if exists liquidacion_contrato_id_periodo_key;
alter table liquidacion
  add constraint liquidacion_contrato_id_periodo_key unique (contrato_id, periodo);
