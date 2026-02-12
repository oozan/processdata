-- connect to the newly created database
\c pda;


SELECT
  time_bucket_gapfill('1 min', ts) as min,
  tag_id,
  locf(AVG(CAST(val AS NUMERIC(12,4)))) AS data_value
FROM processdata
WHERE
  ts BETWEEN '2022-04-21' AND '2022-04-22'
GROUP BY min, tag_id;