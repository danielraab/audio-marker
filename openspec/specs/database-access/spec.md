# database-access Specification

## Purpose

How the app, CLI scripts and e2e harness connect to the SQLite database through Prisma, how the Prisma CLI is configured, and how stored data stays compatible across upgrades.

## Requirements

### Requirement: Single database client factory
Every component that talks to the database (the Next.js server, the CLI scripts `scripts/seed.ts` and `scripts/create-admin.ts`, and the e2e harness) SHALL create its Prisma client through one shared factory. The factory SHALL connect to the SQLite database through the `better-sqlite3` driver adapter, using the given database URL or, if none is given, `DATABASE_URL`.

#### Scenario: Server uses the configured database
- **WHEN** the app starts with `DATABASE_URL="file:/app/data/db.sqlite"`
- **THEN** all queries of the server read and write `/app/data/db.sqlite`

#### Scenario: E2E harness uses its own database
- **WHEN** the e2e setup creates a client with the e2e database URL
- **THEN** the fixture data is written to `data/e2e.sqlite` and not to the database in `DATABASE_URL`

#### Scenario: CLI script uses the configured database
- **WHEN** `pnpm admin:create <email>` runs with `DATABASE_URL` set
- **THEN** the user is created or promoted in that database

### Requirement: Prisma CLI reads its configuration from prisma.config.ts
The Prisma CLI (`generate`, `migrate deploy`, `migrate dev`, `db push`, `studio`) SHALL take the schema path, the migrations path and the datasource URL from `prisma.config.ts`. The datasource URL SHALL come from `DATABASE_URL`, and `.env` SHALL be loaded when present.

#### Scenario: Migrations on container start
- **WHEN** the Docker container starts with `DATABASE_URL` set and pending migrations exist
- **THEN** `prisma migrate deploy` applies them to that database before the server starts

#### Scenario: Local development with .env
- **WHEN** a developer runs `pnpm db:migrate` with `DATABASE_URL` defined only in `.env`
- **THEN** the migrations are applied to the database named in `.env`

### Requirement: Prisma CLI and client versions stay in step
The `prisma` CLI, `@prisma/client` and the Prisma driver adapter SHALL be on the same major and minor version, and automated dependency updates SHALL bump them together.

#### Scenario: Dependabot bumps Prisma
- **WHEN** Dependabot finds a new Prisma release
- **THEN** it opens one pull request that updates `prisma`, `@prisma/client` and `@prisma/adapter-better-sqlite3` together

#### Scenario: Client generation on install
- **WHEN** `pnpm install` runs the `postinstall` script `prisma generate`
- **THEN** the client is generated without errors into the configured output folder

### Requirement: Existing databases keep working after the upgrade
Upgrading Prisma SHALL NOT change the database schema or require data migration. A database created with the previous version SHALL be readable and writable without manual steps. The client SHALL store `DateTime` values as epoch milliseconds, the format Prisma 6 used, and SHALL read both epoch milliseconds and the `CURRENT_TIMESTAMP` text written by SQL migrations.

#### Scenario: Upgrade an existing installation
- **WHEN** a Docker installation with an existing `/app/data/db.sqlite` is updated to the new image
- **THEN** the app starts, `prisma migrate deploy` reports no pending migrations, and existing users, audios, markers and playlists are available

#### Scenario: New rows match the existing date format
- **WHEN** the app creates a row in a database written by Prisma 6
- **THEN** its `DateTime` columns are stored as integers (epoch milliseconds), like the existing rows

#### Scenario: Dates written by migrations are readable
- **WHEN** the app reads the default legal pages inserted by the migrations with `CURRENT_TIMESTAMP`
- **THEN** their `createdAt` and `updatedAt` are valid dates

### Requirement: DateTime values use one storage format
Every `DateTime` column SHALL hold epoch milliseconds (SQLite `integer`) after all migrations have run. Text values written by earlier SQL migrations SHALL be converted to the same instant in epoch milliseconds. Text that SQLite cannot parse as a date SHALL be left unchanged rather than lost.

#### Scenario: Users migrated from an older release
- **WHEN** a database from v0.7.0 is migrated to the current schema
- **THEN** `User.createdAt` and `User.updatedAt` of every existing user are integers

#### Scenario: Ordering by creation date
- **WHEN** a user migrated from an older release and a user created afterwards are listed ordered by `createdAt`
- **THEN** the migrated user comes first

#### Scenario: Text in any supported format
- **WHEN** a `DateTime` column holds `2026-12-04 08:59:21`, `2026-12-04 08:59:21.123`, `2026-12-04T08:59:21.123Z` or `2026-12-04T10:59:21.123+02:00`
- **THEN** the migration stores the epoch milliseconds of that UTC instant

#### Scenario: Unparseable text
- **WHEN** a `DateTime` column holds text that is not a date
- **THEN** the value is left unchanged and the migration succeeds

#### Scenario: Already normalized data
- **WHEN** the migration runs on a database whose `DateTime` values are all integers
- **THEN** no value changes
