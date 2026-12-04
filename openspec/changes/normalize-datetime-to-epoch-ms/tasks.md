## 1. Migration

- [x] 1.1 Add `prisma/migrations/<timestamp>_normalize_datetime_to_epoch_ms/migration.sql` with one guarded `UPDATE` per `DateTime` column (all 13 tables)
- [x] 1.2 Check that `prisma migrate deploy` applies it and that `prisma migrate diff` reports no schema drift

## 2. Tests

- [x] 2.1 Upgrade test: v0.7.0-shaped database → all migrations → no text in any `DATETIME` column, and migrated users sort before newer users
- [x] 2.2 Format test: `CURRENT_TIMESTAMP` text, fractional seconds, ISO `Z`, `+02:00` offset and unparseable text
- [x] 2.3 Coverage test: every `DATETIME` column at that point of the schema is updated by the migration
- [x] 2.4 Adjust `src/server/prismaClient.test.ts`: migrated legal pages are no longer text, so cover reading text dates with an explicit row

## 3. Docs

- [x] 3.1 Add the convention "data migrations write epoch milliseconds" to `docs/decisions/0004-migrate-to-prisma-7.md` (consequences)
- [x] 3.2 Changelog entry under Fixed

## 4. Verification

- [x] 4.1 `make check`, `make test-ci` and `make test-e2e` pass
- [x] 4.2 Upgrade the v0.7.0 test database with the new image: no text dates, correct user order
