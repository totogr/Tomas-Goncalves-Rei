-- El estado de un contrato y de un local se deducen de las fechas.
--
-- Antes se guardaban una vez y no se recalculaban: un contrato vencido seguia
-- "vigente" y su local no se podia volver a alquilar. Ahora lo calcula
-- lib/dominio/estadoContrato.ts cada vez que hace falta.
--
-- fecha_fin_pactada queda en null salvo que haya una baja anticipada: ahi guarda
-- el fin que se habia pactado. Es lo que distingue "dado de baja" de "finalizado".
--
-- En la nube: pegar en Supabase > SQL Editor JUNTO con el deploy de la v2, no
-- antes. La version publicada hoy todavia lee las columnas que se borran.

alter table contrato add column if not exists fecha_fin_pactada date;
alter table contrato drop column if exists estado;
alter table local drop column if exists estado;
