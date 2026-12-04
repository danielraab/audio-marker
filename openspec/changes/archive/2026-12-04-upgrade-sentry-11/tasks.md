## 1. Upgrade

- [x] 1.1 Bump `@sentry/nextjs` to `^11.19.0` and update the lockfile (from Dependabot PR #45)
- [x] 1.2 Import `withSentryConfig` from `@sentry/nextjs/config` in `next.config.js`
- [x] 1.3 Remove `enableLogs` and `sendDefaultPii` from `sentry.server.config.ts`, `sentry.edge.config.ts` and `src/instrumentation-client.ts`

## 2. Documentation

- [x] 2.1 Add decision record `docs/decisions/0005-upgrade-sentry-11.md`
- [x] 2.2 Add a changelog entry

## 3. Verification

- [x] 3.1 `make check` and `make test-ci` pass
- [x] 3.2 `pnpm build` succeeds without `SENTRY_AUTH_TOKEN`
- [x] 3.3 `make test-e2e` passes
