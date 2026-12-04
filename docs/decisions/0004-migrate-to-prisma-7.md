# 0004: Migrate to Prisma 7 with the better-sqlite3 driver adapter

- **Status**: Accepted, implemented
- **Date**: 2026-12-04
- **Change**: `openspec/changes/migrate-to-prisma-7`

## Context

Dependabot PR #29 bumped only `@prisma/client` to 7.10.1. CI failed on install because the `prisma` 6.19.2 CLI cannot generate a 7.x client. Prisma 7 is a major release:

- The Rust query engine is gone. Every client needs a driver adapter.
- The connection URL moves from `schema.prisma` to `prisma.config.ts`. The CLI no longer loads `.env`.
- The `prisma-client-js` generator is deprecated in favor of `prisma-client`, which generates TypeScript into the project.
- `datasourceUrl`, `Prisma.dmmf` and `db push --skip-generate` are removed.
- Destructive CLI commands (e.g. `db push --accept-data-loss`) refuse to run when invoked by an AI agent without the user's consent.

Two facts about existing databases shaped the decision:

- Prisma 6 stored `DateTime` values in SQLite as epoch milliseconds (integers). The SQLite adapter writes ISO strings by default.
- Rows inserted by SQL migrations (the default legal pages) store `CURRENT_TIMESTAMP` text.

## Decision

- Upgrade `prisma` and `@prisma/client` together to 7.10.1 and use `@prisma/adapter-better-sqlite3`.
- Build every client in one factory, `src/server/prismaClient.ts`, used by the app (`src/server/db.ts`), the CLI scripts and the e2e harness. The factory sets `timestampFormat: "unixepoch-ms"`, so new rows match the integers Prisma 6 wrote. It has no `~/env` or `server-only` dependency.
- Generate the client with `prisma-client` into `src/generated/prisma`. The folder is gitignored, excluded from Biome, generated on install, and copied through the Docker stages.
- `prisma.config.ts` holds the schema path, the migrations path and an optional `DATABASE_URL`, and loads `.env` with `dotenv`. The URL is optional because `prisma generate` runs on install without a database.
- The e2e setup builds its database with `prisma migrate deploy` instead of `db push --accept-data-loss`. It is not destructive, and the database is built from the real migrations, like production. The seed removes the default legal pages the migrations insert.
- A Dependabot group `prisma` (`prisma`, `@prisma/*`, all update types) bumps the CLI, client and adapter in one PR.

## Alternatives considered

- **Stay on Prisma 6**: no further security fixes, and Dependabot keeps proposing the bump.
- **`@prisma/adapter-libsql`**: aimed at Turso and remote libSQL. It is heavier and adds nothing for a local file.
- **Keep `prisma-client-js`**: deprecated in 7, so it only postpones the generator change.
- **Default ISO timestamps**: new rows would be text while existing rows are integers. SQLite orders integers before text, so ordering and comparisons such as session expiry would break silently on upgraded databases.
- **One-off data migration of all DateTime columns to ISO**: possible, but it would rewrite every row of every installation for no user benefit, and it would make rollback to the previous image unsafe.
- **Keep `db push` in e2e and pass the consent variable**: it would get around a safety check that exists for good reason, and `migrate deploy` is the better test anyway.

## Consequences

- Positive: on a supported Prisma line. Clients are created in one place. Existing databases work unchanged (covered by unit tests against the real migrations), and rollback to the previous image stays possible. The e2e database now goes through the production migrations.
- Convention: SQL data migrations write `DateTime` values as epoch milliseconds (`CAST(ROUND((julianday('now') - 2440587.5) * 86400000) AS INTEGER)`), never `CURRENT_TIMESTAMP` text. Earlier migrations did, and `20261204120000_normalize_datetime_to_epoch_ms` converts those values (change `normalize-datetime-to-epoch-ms`).
- Negative: a native dependency (`better-sqlite3`) to keep working in the Alpine image. A relative SQLite path in `DATABASE_URL` now resolves from the working directory instead of `prisma/`, which affects local setups only. Switching to PostgreSQL/MySQL now also means swapping the adapter in the factory.
