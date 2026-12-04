## Why

Prisma stores `DateTime` values in SQLite as epoch milliseconds (integers), but several SQL migrations wrote `CURRENT_TIMESTAMP` text. The Better Auth migration (`20261203130000`) does it for `User.createdAt`/`updatedAt` and `Account.createdAt`/`updatedAt` of every existing row. The default legal page migrations do it for `LegalInformation`. SQLite orders every integer before every text value, so sorting and comparing these columns gives wrong results: users migrated from an older release sort after users created later. Earlier fixes covered single columns (`listenedAt`, `Session.createdAt`), and the problem came back with the next data migration. The Better Auth migration is not released yet, so fixing this now keeps the mixed state from reaching production databases.

## What Changes

- Add a forward-only migration that converts every text value in every `DateTime` column of every table to epoch milliseconds. Values SQLite cannot parse as a date stay untouched. Running it on already-normalized data changes nothing.
- Add a test that applies the migrations to a database in the pre-Better-Auth shape (as left by v0.7.0) and asserts that no `DATETIME` column holds text afterwards.
- Add a test that fails if the migration misses a `DATETIME` column that exists at that point of the schema.
- Applied migrations are not edited, so databases that already ran them do not get checksum warnings.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `database-access`: adds the requirement that all stored `DateTime` values use one format (epoch milliseconds), including values written by SQL migrations. The capability is introduced by change `migrate-to-prisma-7`.

## Impact

- **Code**: a new migration in `prisma/migrations/`, a new unit test, a changelog entry.
- **Data**: existing databases are rewritten in place on the next `prisma migrate deploy` (container start): text `DateTime` values become integers representing the same instant. No schema change.
- **Ordering**: lists ordered by `createdAt` (e.g. the admin user list) show migrated users in creation order again.
- **Rollback**: older images read integer dates as they always did, so rolling back stays safe.
