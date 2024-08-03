#!/bin/bash
set -euo pipefail

# Applies backend/migrations on first container start and records each one, so ensureTestDatabaseSchema
# only applies migrations added after this container was created.
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -c "CREATE TABLE IF NOT EXISTS _test_applied_migrations (name TEXT PRIMARY KEY)"

for migration in /migrations/*.sql; do
  migration_name="$(basename "$migration")"
  echo "Applying migration ${migration_name}..."
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$migration"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
    -c "INSERT INTO _test_applied_migrations (name) VALUES ('${migration_name}')"
done
