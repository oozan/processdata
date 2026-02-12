CREATE DATABASE ers;
​
-- connect to the newly created database
\c ers;
​


CREATE TABLE IF NOT EXISTS mills
(
    mill_id        int UNIQUE NOT NULL,
    name           VARCHAR(50),
    division       VARCHAR(50)        NOT NULL,
    data_scope     VARCHAR(255),
    data_retention VARCHAR(255),
    created        timestamp          NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tags
(
    tag_id      VARCHAR(128) UNIQUE NOT NULL,
    source      VARCHAR(50),
    description VARCHAR(50),
    mill_id     int,
    created     timestamp NOT NULL DEFAULT NOW(),
    FOREIGN KEY (mill_id) REFERENCES mills(mill_id) ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_mill_tags
    ON tags (mill_id, tag_id);

CREATE TABLE IF NOT EXISTS tag_values
(
    id             SERIAL,
    tag_id         VARCHAR(128)    NOT NULL,
    measurement_ts timestamp       NOT NULL,
    ingestion_ts   timestamp       NOT NULL,
    val            NUMERIC(20, 17) NOT NULL,
    created        timestamp       NOT NULL DEFAULT NOW(),
    PRIMARY KEY (tag_id, created),
    CONSTRAINT fk_tag FOREIGN KEY (tag_id) REFERENCES tags(tag_id) ON UPDATE CASCADE
);


CREATE TABLE IF NOT EXISTS process_computed_values
    (
        id         INT NOT NULL,
        tag_id     VARCHAR(128) NOT NULL,
        ts         timestamp NOT NULL,
        val        numeric,
        type       VARCHAR(50) NOT NULL,
        FOREIGN KEY (id) REFERENCES mills(mill_id) ON UPDATE CASCADE,
        UNIQUE(id, tag_id, val)
    );

CREATE INDEX IF NOT EXISTS tag_values_tag_id
    ON tag_values (tag_id);

CREATE INDEX IF NOT EXISTS tag_values_measurement_ts
    ON tag_values (measurement_ts);

CREATE INDEX IF NOT EXISTS tag_values_ingestion_ts
    ON tag_values (ingestion_ts);

CREATE INDEX IF NOT EXISTS tag_id_measurement_ts
    ON tag_values (tag_id, measurement_ts);

CREATE INDEX IF NOT EXISTS tag_id_ingestion_ts
    ON tag_values (tag_id, ingestion_ts);

CREATE TABLE IF NOT EXISTS tag_metadata
(
    id      SERIAL,
    tag_id  VARCHAR(128) NOT NULL,
    key     VARCHAR(50)  NOT NULL,
    val     VARCHAR(50)  NOT NULL,
    updated timestamp    NOT NULL
);

-- Create retention policies before inserting data to the tables
SELECT *
FROM create_hypertable('tag_values', 'created', chunk_time_interval => INTERVAL '30 days', if_not_exists => TRUE);
SELECT add_retention_policy('tag_values', INTERVAL '30 days', if_not_exists => TRUE);


SELECT *
FROM create_hypertable('tag_metadata', 'updated', chunk_time_interval => INTERVAL '30 days', if_not_exists => TRUE);
SELECT add_retention_policy('tag_metadata', INTERVAL '30 days', if_not_exists => TRUE);
