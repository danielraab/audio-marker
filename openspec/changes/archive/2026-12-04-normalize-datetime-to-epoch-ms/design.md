## Context

Prisma (6 and 7, with `timestampFormat: "unixepoch-ms"`) writes `DateTime` as epoch milliseconds. SQL migrations that fill dates with `CURRENT_TIMESTAMP` or `datetime(...)` write text such as `2026-12-04 08:59:21`. Known sources:

- `20251028001909_remove_listen_counter_convert_to_records`: `listenedAt` (fixed later by `20260208180000_normalize_listenedAt_format`)
- `20251028140000/140100/140200` default legal pages: `LegalInformation.createdAt`/`updatedAt`
- `20261019185429_add_passkeys`: `Session.createdAt` (normalized in the same migration)
- `20261203130000_migrate_to_better_auth`: `User` and `Account` `createdAt`/`updatedAt` for every existing row

Found during the Prisma 7 upgrade test. After upgrading a v0.7.0 database, the old user had text dates, the new user integer dates, and `ORDER BY createdAt` listed the new user first.

## Goals / Non-Goals

**Goals:**
- One storage format in every `DateTime` column of existing and new databases.
- A fix that also works for databases that already applied the earlier migrations.
- A test that catches a missed column.

**Non-Goals:**
- Editing applied migrations.
- Changing the format Prisma writes.
- Removing the `DEFAULT CURRENT_TIMESTAMP` column defaults. Prisma always sends the value itself, so the defaults only matter for raw SQL inserts.

## Decisions

### 1. A new forward-only migration covering all DateTime columns
It runs one `UPDATE … WHERE typeof(col) = 'text' AND julianday(col) IS NOT NULL` per `DateTime` column (29 columns in 13 tables).
- *Alternative: edit `20261203130000` to write integers.* It only prevents new text values: databases that already ran it (dev, any master deployment) would keep them, and Prisma warns about modified applied migrations.
- *Alternative: fix only `User`/`Account`.* That is the per-column approach that has already failed twice.

### 2. Conversion with `julianday()`
`CAST(ROUND((julianday(col) - 2440587.5) * 86400000) AS INTEGER)` handles `CURRENT_TIMESTAMP` text, fractional seconds, ISO `T`/`Z` and `±HH:MM` offsets. It keeps millisecond precision (checked: rounding error far below 1 ms) and works on any SQLite version.
- *Alternative: the `strftime('%s') * 1000 + SUBSTR(…)` pattern of `20260208180000`.* It ignores timezone offsets and depends on the string position of the milliseconds.
- *Alternative: `unixepoch(col, 'subsec')`.* Needs SQLite 3.42 in the Prisma schema engine. Not worth the dependency.

### 3. Unparseable text stays as it is
`julianday()` returns NULL for non-dates. Without the guard, the `UPDATE` would set NOT NULL columns to NULL (and fail) or lose the value of nullable ones. Data we do not understand is better left visible than destroyed.

### 4. Tests built from the real migration files
Following `src/server/auth/betterAuthMigration.test.ts`, the test applies the migrations to an in-memory `node:sqlite` database:
- **Upgrade test**: migrate to the v0.7.0 shape, insert a user (without `createdAt`, as v0.7.0 had none) and an audio, apply the rest, assert there are no text values and the ordering is correct.
- **Format test**: insert text in each supported format and an unparseable value right before the new migration, apply it, check the results.
- **Coverage test**: list every `DATETIME` column via `PRAGMA table_info` at that point of the schema and assert the migration file updates each one.

## Risks / Trade-offs

- **[Large tables]** `AudioListenRecord`/`PlaylistListenRecord` can have many rows. → Each `UPDATE` only touches text rows (`WHERE typeof = 'text'`), and those tables were already normalized by `20260208180000`.
- **[Future migrations write text again]** → The coverage test only guards the columns that exist now. Add a note to the decision record: data migrations write epoch milliseconds (`CAST(ROUND((julianday('now') - 2440587.5) * 86400000) AS INTEGER)`), never `CURRENT_TIMESTAMP`.

## Migration Plan

Applied automatically by `prisma migrate deploy` on container start. Rollback: older images read integer dates, so no action is needed.
