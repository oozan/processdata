CREATE OR REPLACE FUNCTION try_cast(_in text, INOUT _out ANYELEMENT)
  LANGUAGE plpgsql AS
$func$
BEGIN
   EXECUTE format('SELECT %L::%s', $1, pg_typeof(_out))
   INTO  _out;
EXCEPTION WHEN others THEN
END
$func$;

CREATE MATERIALIZED VIEW processdata_aggr_weekly
WITH (timescaledb.continuous) AS
SELECT tag_id, mill_id,
       time_bucket(INTERVAL '1 week', ts) AS date,
       AVG(CAST(val AS NUMERIC(12,4))),
       MIN(CAST(val AS NUMERIC(12,4))),
       MAX(CAST(val AS NUMERIC(12,4)))
FROM processdata
GROUP BY tag_id, mill_id, date;

/*
CREATE MATERIALIZED VIEW processdata_aggr_weekly
WITH (timescaledb.continuous) AS
SELECT tag_id, mill_id,
       time_bucket(INTERVAL '1 week', ts) AS date,
       AVG(try_cast(val, NULL::numeric(12,4))),
       MIN(try_cast(val, NULL::numeric(12,4))),
       MAX(try_cast(val, NULL::numeric(12,4)))
FROM processdata
GROUP BY tag_id, mill_id, date;
*/

SELECT add_continuous_aggregate_policy('processdata_aggr_weekly',
    start_offset => INTERVAL '1 month',
    end_offset => INTERVAL '1 week',
    schedule_interval => INTERVAL '1 week');

CREATE MATERIALIZED VIEW processdata_aggr_daily
WITH (timescaledb.continuous) AS
SELECT tag_id, mill_id,
       time_bucket(INTERVAL '1 day', ts) AS date,
       AVG(CAST(val AS NUMERIC(12,4))),
       MIN(CAST(val AS NUMERIC(12,4))),
       MAX(CAST(val AS NUMERIC(12,4)))
FROM processdata
GROUP BY tag_id, mill_id, date;

/*
CREATE MATERIALIZED VIEW processdata_aggr_daily
WITH (timescaledb.continuous) AS
SELECT tag_id, mill_id,
       time_bucket(INTERVAL '1 day', ts) AS date,
       AVG(try_cast(val, NULL::numeric(12,4))),
       MIN(try_cast(val, NULL::numeric(12,4))),
       MAX(try_cast(val, NULL::numeric(12,4)))
FROM processdata
GROUP BY tag_id, mill_id, date;
*/

SELECT add_continuous_aggregate_policy('processdata_aggr_daily',
    start_offset => INTERVAL '1 week',
    end_offset => INTERVAL '1 day',
    schedule_interval => INTERVAL '1 hour');

