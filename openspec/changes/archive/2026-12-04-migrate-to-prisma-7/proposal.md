## Why

Dependabot PR #29 bumps only `@prisma/client` to 7.10.1 and fails in CI: the `prisma` 6.19.2 CLI cannot generate a 7.x client. Prisma 7 is a major release that removes the Rust query engine, moves the datasource URL out of the schema, requires driver adapters, and replaces the `prisma-client-js` generator. Upgrading needs code and build changes, so it is done as one deliberate migration instead of a dependency bump. Staying on 6.x would leave us without security fixes, because new fixes such as those in 7.10.1 ship only for 7.x.

## What Changes

- Bump `prisma` (CLI) and `@prisma/client` together to `^7.10.1`. Supersedes and closes PR #29.
- Add `prisma.config.ts` at the repository root. It holds the schema path, the migrations path and the datasource URL read from `DATABASE_URL`, and it loads `.env` explicitly.
- `prisma/schema.prisma`: switch the generator to `prisma-client` with an explicit `output`, remove `binaryTargets` and remove `url` from the `datasource` block.
- Add the SQLite driver adapter `@prisma/adapter-better-sqlite3` (and its native `better-sqlite3` dependency). Create every `PrismaClient` through one shared factory that passes the adapter.
- Update all client consumers to the generated client path and the factory: `src/server/db.ts`, `scripts/seed.ts`, `scripts/create-admin.ts`, `e2e/prepare.ts` and `e2e/support/sessions.ts`.
- Remove the `--skip-generate` flag from `prisma db push` in the e2e setup (the flag was removed in 7).
- Docker: copy `prisma.config.ts` into the `deps` and `runner` stages. Make sure the native `better-sqlite3` binary builds or loads on `node:26-alpine` (musl).
- `.github/dependabot.yml`: add a `prisma` group (`prisma`, `@prisma/*`) so the CLI, client and adapter are always bumped together.
- **BREAKING** (developers only): a relative SQLite path in `DATABASE_URL` is resolved against the current working directory instead of the `prisma/` folder. Docker and e2e already use absolute paths. `.env.example` and the README are updated.
- Add decision record `docs/decisions/0004-migrate-to-prisma-7.md` and a changelog entry.

## Capabilities

### New Capabilities
- `database-access`: how the app, the CLI scripts and the e2e harness connect to the SQLite database: one client factory with a driver adapter, configuration from `DATABASE_URL`, migrations on container start, and the Prisma CLI and client versions kept in step.

### Modified Capabilities
<!-- None: user-facing behavior does not change. -->

## Impact

- **Dependencies**: `prisma` and `@prisma/client` 6 → 7. New: `@prisma/adapter-better-sqlite3` and `better-sqlite3`, a native module with prebuilt binaries for glibc and musl.
- **Code**: `src/server/db.ts`, `scripts/seed.ts`, `scripts/create-admin.ts`, `e2e/prepare.ts`, `e2e/support/sessions.ts`, `prisma/schema.prisma`, new `prisma.config.ts`, new generated client folder (gitignored, excluded from Biome).
- **Build / deploy**: `docker/Dockerfile`, `docker/docker-entrypoint.sh` (`prisma migrate deploy` and `prisma generate` now read `prisma.config.ts`), `.github/dependabot.yml`. Node 26 in CI and Docker already meets Prisma 7's engine requirement (`^20.19 || ^22.12 || >=24`).
- **Libraries**: `better-auth` and `@better-auth/prisma-adapter` 1.7.29 take the `db` instance as is. Their compatibility with Prisma 7 is verified by the auth unit tests and the e2e sign-in flows.
- **Data**: no schema or migration changes. Existing databases keep working.
