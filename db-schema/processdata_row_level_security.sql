-- connect to the newly created database
\c pda;

CREATE TABLE IF NOT EXISTS mill_access
(
      mill_id        INT NOT NULL,
      user_name      VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS tags_access
(
    tag_id    VARCHAR(100) NOT NULL,
    mill_id   INT NOT NULL,
    user_name VARCHAR(100)
);

ALTER TABLE processdata ENABLE ROW LEVEL SECURITY;

CREATE POLICY mill_read_access ON processdata FOR SELECT
  USING (mill_id in (SELECT mill_id FROM mill_access WHERE user_name = current_user));

CREATE POLICY tags_read_access ON processdata FOR SELECT
  USING (tag_id in (SELECT tag_id FROM tags_access as ta WHERE ta.user_name = current_user
    AND ta.tag_id = tag_id AND ta.mill_id = mill_id));