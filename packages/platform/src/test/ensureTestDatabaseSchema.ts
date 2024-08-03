import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Knex } from 'knex'
import { TestConnection } from './dataAccess/adapters/knex/TestConnection'

const APPLIED_MIGRATIONS_TABLE = '_test_applied_migrations'

function resolveBackendMigrationsDirectory(): string {
  const candidates = [
    resolve(process.cwd(), 'backend/migrations'),
    resolve(process.cwd(), '../backend/migrations'),
    resolve(process.cwd(), '../../backend/migrations')
  ]
  for (const directory of candidates) {
    if (existsSync(directory)) {
      return directory
    }
  }
  throw new Error('backend/migrations not found from test cwd; run tests from a workspace package')
}

/**
 * Applies backend SQL migrations not yet recorded in `_test_applied_migrations`.
 * test-docker/init-test.sh records every migration it applies on first container start, so this only runs newer ones.
 */
export async function ensureTestDatabaseSchema(databaseUrl: string): Promise<void> {
  const knex: Knex = TestConnection.connect(databaseUrl)

  await knex.raw(`
    CREATE TABLE IF NOT EXISTS ${APPLIED_MIGRATIONS_TABLE} (
      name TEXT PRIMARY KEY
    )
  `)

  const migrationsDirectory = resolveBackendMigrationsDirectory()
  const migrationFiles = readdirSync(migrationsDirectory)
    .filter((name) => name.endsWith('.sql'))
    .sort()

  for (const migrationName of migrationFiles) {
    const alreadyApplied = await knex(APPLIED_MIGRATIONS_TABLE).where({ name: migrationName }).first()
    if (alreadyApplied) {
      continue
    }

    const sql = readFileSync(join(migrationsDirectory, migrationName), 'utf8')
    await knex.raw(sql)
    await knex(APPLIED_MIGRATIONS_TABLE).insert({ name: migrationName })
  }

  await TestConnection.destroy()
}
