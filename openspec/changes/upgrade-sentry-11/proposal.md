## Why

Dependabot PR #45 bumps `@sentry/nextjs` from 10.78.0 to 11.19.0 and fails the CI type check. Sentry 11 is a major release: `withSentryConfig` moved to a separate entry point and the `enableLogs` and `sendDefaultPii` init options were removed or replaced. Staying on 10.x would leave us without future SDK fixes, so the config is adapted to v11.

## What Changes

- Bump `@sentry/nextjs` to `^11.19.0`. Done in Dependabot PR #45.
- `next.config.js`: import `withSentryConfig` from `@sentry/nextjs/config` instead of `@sentry/nextjs`.
- `sentry.server.config.ts`, `sentry.edge.config.ts`, `src/instrumentation-client.ts`:
  - Remove `enableLogs: true`. In v11, logs are sent whenever a logging integration is active; `consoleLoggingIntegration` stays, so console logs are still sent.
  - Remove `sendDefaultPii: true`. The v11 default `dataCollection` matches what `sendDefaultPii: true` collected in v10.
- No change for the tunnel route: v11 runs `/monitoring` requests through the Next.js middleware, but the app has no middleware or proxy.
- Add decision record `docs/decisions/0005-upgrade-sentry-11.md` and a changelog entry.

## Capabilities

### New Capabilities
- `error-monitoring`: errors, traces and console logs from server, edge and browser are reported to Sentry, routed through the `/monitoring` tunnel, with the same data collection as before the upgrade.

### Modified Capabilities
<!-- None -->

## Impact

- **Dependencies**: `@sentry/nextjs` 10 → 11 (pulls `@opentelemetry/api` 1.10, drops the Babel 8 build dependencies).
- **Code**: `next.config.js`, `sentry.server.config.ts`, `sentry.edge.config.ts`, `src/instrumentation-client.ts`.
- **Data sent to Sentry**: unchanged in scope (user info, cookies, headers, request bodies, DB query data), as with `sendDefaultPii: true` before. Sentry's built-in scrubbing still applies.
- **Users**: no visible change.
