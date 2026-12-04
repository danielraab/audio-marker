## 1. Dependencies and configuration

- [x] 1.1 Bump `prisma` and `@prisma/client` to `^7.10.1`, add `@prisma/adapter-better-sqlite3` (same version) and `dotenv`, and run `pnpm install`
- [x] 1.2 Add `prisma.config.ts` (schema path, migrations path, `datasource.url` from `DATABASE_URL`, `import "dotenv/config"`)
- [x] 1.3 Update `prisma/schema.prisma`: generator `prisma-client` with `output = "../src/generated/prisma"`, remove `binaryTargets`, remove `url` from `datasource`
- [x] 1.4 Add `src/generated/` to `.gitignore` and to the Biome ignore list, and make sure `pnpm install` generates the client

## 2. Client factory and consumers

- [x] 2.1 Add `src/server/prismaClient.ts` with `createPrismaClient({ url?, log? })` using `PrismaBetterSqlite3`, plus a unit test (URL passed through, `DATABASE_URL` fallback)
- [x] 2.2 Refactor `src/server/db.ts` to use the factory and import types from `~/generated/prisma/client`
- [x] 2.3 Update `scripts/seed.ts` and `scripts/create-admin.ts` to use the factory
- [x] 2.4 Update `e2e/prepare.ts` to use the factory with `E2E_DATABASE_URL`, and remove `--skip-generate` from `prisma db push`
- [x] 2.5 Update `e2e/support/sessions.ts`: import from the generated client and replace `Prisma.dmmf` with `Prisma.SessionScalarFieldEnum`
- [x] 2.6 Replace any remaining `@prisma/client` imports (e.g. test mocks) with the generated path

## 3. Build and deployment

- [x] 3.1 Dockerfile: copy `prisma.config.ts` in the `deps` stage (before `pnpm i`) and in the `runner` stage
- [x] 3.2 Verify that `better-sqlite3` loads on `node:26-alpine`. If not, add the build tools to the `deps` stage only
- [x] 3.3 Check that `docker/docker-entrypoint.sh` (`prisma migrate deploy`, `prisma generate`) works with the config file
- [x] 3.4 Build the image and start it against a copy of an existing database: no pending migrations, app loads, sign-in works

## 4. Tooling and docs

- [x] 4.1 `.github/dependabot.yml`: add a `prisma` group (`prisma`, `@prisma/*`, all update types)
- [x] 4.2 Update `.env.example` and the README: relative SQLite paths now resolve from the working directory
- [x] 4.3 Write `docs/decisions/0004-migrate-to-prisma-7.md` (context, decision, alternatives, consequences)
- [x] 4.4 Add a changelog entry

## 5. Verification

- [x] 5.1 `make check` passes
- [x] 5.2 `make test-ci` passes (typecheck, lint, unit tests)
- [x] 5.3 `make test-e2e` passes, including the sign-in and passkey flows
- [x] 5.4 Resolve the open question about e2e runs against older releases (design.md)
- [x] 5.5 Open the PR and close Dependabot PR #29 with a link to it
