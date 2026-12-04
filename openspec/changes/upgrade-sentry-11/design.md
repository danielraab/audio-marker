## Context

The app uses `@sentry/nextjs` with three init files (server, edge, browser) and wraps `next.config.js` with `withSentryConfig`. Dependabot PR #45 bumps the SDK to 11.19.0; the CI type check fails because v11 moved `withSentryConfig` to `@sentry/nextjs/config` and removed `enableLogs`. The v11 migration guide also replaces `sendDefaultPii` with `dataCollection` and routes tunnel requests through middleware.

## Goals / Non-Goals

**Goals:**
- Build, type check and run on Sentry 11 with the same reporting as on 10.

**Non-Goals:**
- Merging the three near-identical init files into one shared module.
- Changing sample rates, log levels or the amount of collected data.
- Adopting new v11 features (span streaming options, `reactComponentAnnotation`).

## Decisions

- **Import `withSentryConfig` from `@sentry/nextjs/config`.** This is the only v11 export. The build options (`webpack.automaticVercelMonitors`, `webpack.treeshake.removeDebugLogging`, `tunnelRoute`, `widenClientFileUpload`) already use the v10.30+ layout and are still valid.
- **Drop `enableLogs`.** v11 sends logs whenever a logging integration is active; `consoleLoggingIntegration` stays in all three files. Alternative: `Sentry.logger.*` calls — not needed, the app logs through `console`.
- **Drop `sendDefaultPii: true` and rely on the default `dataCollection`.** The migration guide states that the v11 default matches `sendDefaultPii: true`. Alternative: spell out `dataCollection` explicitly — more code that must track SDK defaults, with no behavior gain. Restricting collection would be a product decision outside this upgrade.
- **Tunnel route unchanged.** v11 runs `/monitoring` through middleware; the app has no `middleware.ts` or `proxy.ts`, so nothing is blocked. `tunnelRoute` is deprecated in v11 but still works; moving to `tunnel: true` plus `serveTunnelIntegration()` is a follow-up before v12.

## Risks / Trade-offs

- [v11 default data collection could widen in later minor releases] → The decision record notes the choice; revisit if Sentry changes defaults.
- [Span streaming is the default in v11; trace data in Sentry may look different] → No custom `beforeSendTransaction` or `ignoreTransactions` are used, so nothing breaks.
- [Runtime behavior is not covered by unit tests] → Type check, production build (CI Build Check) and the e2e suite run against the upgraded SDK.

## Migration Plan

Merge replaces PR #45. Rollback: revert the commit to return to 10.78.0.
