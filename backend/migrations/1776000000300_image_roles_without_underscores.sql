DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'image_role' AND e.enumlabel = 'profile_picture'
  ) THEN
    ALTER TYPE image_role RENAME VALUE 'profile_picture' TO 'profilePicture';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'image_role' AND e.enumlabel = 'recipe_step'
  ) THEN
    ALTER TYPE image_role RENAME VALUE 'recipe_step' TO 'recipeStep';
  END IF;
END $$;

ALTER TYPE image_role ADD VALUE IF NOT EXISTS 'inline';
