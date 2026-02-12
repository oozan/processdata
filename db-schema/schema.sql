CREATE DATABASE pda;

-- connect to the newly created database
\c pda;

-- make sure timescaledb extension is active
CREATE EXTENSION IF NOT EXISTS timescaledb;

CREATE TABLE IF NOT EXISTS mills
(
  mill_id        INT UNIQUE NOT NULL,
  code           VARCHAR(10),
  name           VARCHAR(100) NOT NULL,
  division       VARCHAR(50) NOT NULL,
  data_scope     VARCHAR(500),
  data_retention VARCHAR(500),
  created        timestamptz NOT NULL DEFAULT NOW(),
  PRIMARY KEY (mill_id)
);

CREATE TABLE IF NOT EXISTS controlvalues
(
  id            SERIAL,
  tag_id        VARCHAR(100) NOT NULL,
  val           VARCHAR(100),
  ts            timestamptz NOT NULL,
  ing           timestamptz NOT NULL DEFAULT NOW(),
  src           VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS tags
(
  tag_id        VARCHAR(100) NOT NULL UNIQUE,
  mill_id       INT NOT NULL,
  aggr_weekly   BOOLEAN DEFAULT false,
  aggr_daily    BOOLEAN DEFAULT false,
  source        VARCHAR(100),
  desc_local    VARCHAR(1000),
  desc_eng      VARCHAR(1000),
	ing           timestamptz NOT NULL DEFAULT NOW(),
  PRIMARY KEY (tag_id, mill_id),
  FOREIGN KEY (mill_id) REFERENCES mills(mill_id) ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS metadata
(
  tag_id        VARCHAR(100) NOT NULL,
  mill_id       INT          NOT NULL,
  key           VARCHAR(100) NOT NULL,
  value         VARCHAR(1000) NOT NULL,
  valid_from    timestamptz NOT NULL,
  PRIMARY KEY (tag_id, mill_id, key, valid_from),
  FOREIGN KEY (tag_id, mill_id) REFERENCES tags (tag_id, mill_id) ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS processdata
(
	tag_id    VARCHAR(100) NOT NULL,
  mill_id   INT          NOT NULL,
	val       VARCHAR(100),
	ts        timestamptz NOT NULL,
	ing       timestamptz NOT NULL DEFAULT NOW(),
	src       VARCHAR(100),
  PRIMARY KEY (tag_id, mill_id, ts),
  FOREIGN KEY (tag_id, mill_id) REFERENCES tags (tag_id, mill_id) ON UPDATE CASCADE
);

SELECT * FROM
create_hypertable(
  'processdata',
  'ts',
  chunk_time_interval => INTERVAL '1 day', 
  if_not_exists => TRUE
);

SELECT add_retention_policy('processdata', INTERVAL '30 days', if_not_exists => TRUE);

CREATE TABLE IF NOT EXISTS processdata_last_received_value
(
	tag_id    VARCHAR(100) NOT NULL,
  mill_id   INT          NOT NULL,
	val       VARCHAR(100),
	ts        timestamptz NOT NULL,
	ing       timestamptz NOT NULL DEFAULT NOW(),
  PRIMARY KEY (tag_id, mill_id),
  FOREIGN KEY (tag_id, mill_id) REFERENCES tags (tag_id, mill_id) ON UPDATE CASCADE
);

CREATE OR REPLACE FUNCTION record_last_value()
RETURNS TRIGGER AS $$
    BEGIN
        INSERT INTO processdata_last_received_value(tag_id, mill_id, val, ts, ing)
        VALUES (NEW.tag_id, NEW.mill_id, NEW.val, NEW.ts, NEW.ing)
        ON CONFLICT ON CONSTRAINT processdata_last_received_value_pkey
        DO UPDATE
            SET val = NEW.val, ts = NEW.ts, ing = NEW.ing;
        RETURN NEW;
    end;
$$ language plpgsql;


CREATE TRIGGER update_last_values AFTER INSERT OR UPDATE ON processdata
    FOR EACH ROW EXECUTE PROCEDURE record_last_value();
