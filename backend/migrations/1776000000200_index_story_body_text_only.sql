-- Per-fragment steps must stay equivalent to @hatsuportal/common visibleTextFromInlineHtml.
CREATE OR REPLACE FUNCTION story_body_searchable_text(body TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
  SELECT trim(
    COALESCE(
      string_agg(
        trim(
          regexp_replace(
            regexp_replace(text_value #>> '{}', '<[^>]*>', '', 'g'),
            '&nbsp;|' || chr(160),
            ' ',
            'g'
          )
        ),
        ' '
      ),
      ''
    )
  )
  FROM (
    SELECT jsonb_path_query(body::jsonb, 'lax $.blocks[*].data.text') AS text_value
    UNION ALL
    SELECT jsonb_path_query(body::jsonb, 'lax $.blocks[*].data.columns[*].blocks[*].data.text')
  ) AS block_texts
$$;

CREATE OR REPLACE FUNCTION update_story_search_vector()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE v_title VARCHAR(255);
BEGIN
  SELECT title INTO v_title FROM posts WHERE id = NEW.id;
  UPDATE posts
  SET search_vector = setweight(to_tsvector('english', COALESCE(v_title, '')), 'A')
                   || setweight(to_tsvector('english', story_body_searchable_text(NEW.body)), 'B')
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION update_post_title_search_vector()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE v_body TEXT;
BEGIN
  IF NEW.post_type = 'story' THEN
    SELECT body INTO v_body FROM stories WHERE id = NEW.id;
    NEW.search_vector := setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A')
                      || setweight(to_tsvector('english', story_body_searchable_text(v_body)), 'B');
  END IF;
  RETURN NEW;
END;
$$;

UPDATE posts p
SET search_vector = setweight(to_tsvector('english', COALESCE(p.title, '')), 'A')
                 || setweight(to_tsvector('english', story_body_searchable_text(s.body)), 'B')
FROM stories s
WHERE s.id = p.id;
