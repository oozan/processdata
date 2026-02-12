-- Synthetic seed data for local development and portfolio demos.
-- These values are fictitious and do not represent real production systems.

insert into mills (mill_id, code, name, division, data_scope, data_retention)
values
  (101, 'S1', 'North Plant', 'Pulp', 'Line A telemetry', '30 days'),
  (202, 'S2', 'South Plant', 'Packaging', 'Line B telemetry', '30 days');

insert into tags (tag_id, mill_id, source, desc_local, desc_eng)
values
  ('FLOW_101_MAIN', 101, 'SIM', 'Main flow rate', 'Main flow rate'),
  ('TEMP_101_DRYER', 101, 'SIM', 'Dryer temperature', 'Dryer temperature'),
  ('PRESS_202_FEED', 202, 'SIM', 'Feed pressure', 'Feed pressure');

insert into metadata (tag_id, mill_id, key, value, valid_from)
values
  ('FLOW_101_MAIN', 101, 'unit', 'l/min', now()),
  ('TEMP_101_DRYER', 101, 'unit', 'c', now()),
  ('PRESS_202_FEED', 202, 'unit', 'bar', now());

insert into processdata (tag_id, mill_id, ts, ing, val, src)
values
  ('FLOW_101_MAIN', 101, now() - interval '15 minutes', now() - interval '15 minutes', '124.1', 'simulator'),
  ('FLOW_101_MAIN', 101, now() - interval '10 minutes', now() - interval '10 minutes', '126.3', 'simulator'),
  ('FLOW_101_MAIN', 101, now() - interval '5 minutes', now() - interval '5 minutes', '125.2', 'simulator'),
  ('TEMP_101_DRYER', 101, now() - interval '10 minutes', now() - interval '10 minutes', '87.4', 'simulator'),
  ('TEMP_101_DRYER', 101, now() - interval '5 minutes', now() - interval '5 minutes', '88.0', 'simulator'),
  ('PRESS_202_FEED', 202, now() - interval '10 minutes', now() - interval '10 minutes', '4.9', 'simulator'),
  ('PRESS_202_FEED', 202, now() - interval '5 minutes', now() - interval '5 minutes', '5.1', 'simulator');
