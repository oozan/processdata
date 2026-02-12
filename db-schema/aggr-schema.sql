CREATE TABLE aggr_val (
      time TIMESTAMPTZ NOT NULL,
      device INTEGER NOT NULL,
      temperature FLOAT NOT NULL,
      PRIMARY KEY(time, device)
);
SELECT * FROM create_hypertable('aggr_val', 'time', 'device', 3);

INSERT INTO aggr_val
SELECT time, (random()*30)::int, random()*80 - 40
FROM generate_series(TIMESTAMP '2022-01-01 00:00:00',
                 TIMESTAMP '2022-06-01 00:00:00',
             INTERVAL '10 min') AS time;

CREATE MATERIALIZED VIEW aggr_val_summary_hourly
WITH (timescaledb.continuous) AS
SELECT device,
       time_bucket(INTERVAL '1 hour', time) AS date,
       AVG(temperature),
       MAX(temperature),
       MIN(temperature)
FROM aggr_val
GROUP BY device, date;

SELECT add_continuous_aggregate_policy('aggr_val_summary_hourly',
    start_offset => INTERVAL '1 month',
    end_offset => INTERVAL '1 h',
    schedule_interval => INTERVAL '1 h');

CREATE MATERIALIZED VIEW aggr_val_summary_daily
WITH (timescaledb.continuous) AS
SELECT device,
       time_bucket(INTERVAL '1 day', time) AS date,
       AVG(temperature),
       MAX(temperature),
       MIN(temperature)
FROM aggr_val
GROUP BY device, date;

SELECT add_continuous_aggregate_policy('aggr_val_summary_daily',
    start_offset => INTERVAL '1 month',
    end_offset => INTERVAL '1 day',
    schedule_interval => INTERVAL '1 day');


CREATE MATERIALIZED VIEW aggr_val_summary_minutes
WITH (timescaledb.continuous) AS
SELECT device,
       time_bucket(INTERVAL '1 min', time) AS date,
       AVG(temperature),
       MAX(temperature),
       MIN(temperature)
FROM aggr_val
GROUP BY device, date;
