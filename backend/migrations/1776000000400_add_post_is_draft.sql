-- Marks posts that are still being composed and have not been finished by their creator.
-- Drafts are hidden from every listing, search and count; only their creator can open them by id.
-- Existing posts are all finished, so the default is FALSE.

ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_draft BOOLEAN NOT NULL DEFAULT FALSE;

-- CREATE OR REPLACE VIEW may only append columns, so is_draft is added last.
CREATE OR REPLACE VIEW story_enriched_read_view AS
SELECT
    stories.id                    AS id,
    posts.title                   AS title,
    posts.visibility              AS visibility,
    stories.body                  AS body,
    posts.created_by_id           AS created_by_id,
    users.name                    AS created_by_name,
    post_image_links.image_id     AS cover_image_id, -- may be null
    array_remove(
        array_agg(DISTINCT post_tag_links.tag_id ORDER BY post_tag_links.tag_id),
        NULL
    )                       AS tag_ids,
    posts.created_at        AS created_at,
    posts.updated_at        AS updated_at,
    posts.is_draft          AS is_draft
FROM stories
INNER JOIN posts
  ON posts.id = stories.id
  AND posts.post_type = 'story'
INNER JOIN users
  ON users.id = posts.created_by_id
LEFT JOIN post_image_links
  ON post_image_links.post_id = posts.id
  AND post_image_links.role = 'cover'
LEFT JOIN post_tag_links
  ON post_tag_links.post_id = posts.id
GROUP BY
    stories.id,
    posts.title,
    posts.visibility,
    stories.body,
    posts.created_by_id,
    users.name,
    post_image_links.image_id,
    posts.created_at,
    posts.updated_at,
    posts.is_draft;
