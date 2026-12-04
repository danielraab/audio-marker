# 0005: Upgrade to Sentry 11 and keep the v10 data collection

- **Status**: Accepted, implemented
- **Date**: 2026-12-04
- **Change**: `openspec/changes/upgrade-sentry-11`

## Context

Dependabot PR #45 bumped `@sentry/nextjs` from 10.78.0 to 11.19.0. The CI type check failed: Sentry 11 moved `withSentryConfig` to `@sentry/nextjs/config` and removed the `enableLogs` init option. It also replaces `sendDefaultPii` with a per-category `dataCollection` option whose default is more permissive than v10's default, and routes tunnel route requests through the Next.js middleware.

## Decision

- Upgrade to `@sentry/nextjs` 11 and import `withSentryConfig` from `@sentry/nextjs/config`.
- Remove `enableLogs`. Console logs are still sent because `consoleLoggingIntegration` stays active, which in v11 is what turns logging on.
- Remove `sendDefaultPii: true` and use the v11 default `dataCollection`, which according to the migration guide matches `sendDefaultPii: true`. The amount of data sent to Sentry does not change.
- Keep the `/monitoring` tunnel route. The app has no middleware or proxy, so it does not block tunnel requests.

## Alternatives considered

- **Stay on Sentry 10**: no code changes, but no further SDK fixes. Rejected.
- **Set `dataCollection` explicitly**: makes the collected categories visible in code, but duplicates the SDK default and has to be kept in sync with it. Rejected for now; worth doing if the project decides to collect less data.
- **Restore the restrictive v10 default** (no user info, cookies or bodies): changes what the operators see in Sentry today. Out of scope for an upgrade.

## Consequences

- The fix is pushed to Dependabot PR #45, so Dependabot no longer rebases that PR on its own.
- What Sentry collects now depends on the SDK default. Future Sentry releases that change this default need a review.
- `tunnelRoute` is deprecated in v11 (the build logs a warning) and will be removed in v12. Its replacement (`tunnel: true` in the browser init plus `serveTunnelIntegration()` on the server) is a follow-up, so this upgrade does not change how events reach Sentry.
- v11 sends spans in the streamed format by default. The app has no span hooks or transaction filters, so nothing needs to change.
