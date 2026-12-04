# error-monitoring Specification

## Purpose

Reporting errors and logs from the app to Sentry.

## Requirements

### Requirement: Sentry reporting in all runtimes
The app SHALL initialize Sentry in the Node.js server, the edge runtime and the browser with the DSN and environment from the validated env, and SHALL report unhandled errors and request errors.

#### Scenario: Server request error
- **WHEN** a server route throws an error and `NEXT_PUBLIC_SENTRY_DSN` is set
- **THEN** the error is sent to Sentry with the configured environment

#### Scenario: Browser error
- **WHEN** a page throws an unhandled error in the browser
- **THEN** the error is sent to Sentry through the `/monitoring` tunnel route

### Requirement: Console logs as Sentry logs
The app SHALL send `console` calls of the levels listed in `NEXT_PUBLIC_SENTRY_LOG_LEVELS` (default `log,warn,error`) to Sentry as logs, in all runtimes.

#### Scenario: Default log levels
- **WHEN** `NEXT_PUBLIC_SENTRY_LOG_LEVELS` is not set and the server calls `console.warn`
- **THEN** the message is sent to Sentry as a log

### Requirement: Data collection scope
The app SHALL collect the same request and user data as with `sendDefaultPii: true` in Sentry 10, which is the Sentry 11 default `dataCollection`.

#### Scenario: Signed-in user error
- **WHEN** an error happens during a request of a signed-in user
- **THEN** the event contains the user info and request data, subject to Sentry's built-in scrubbing

### Requirement: Production builds with source maps
The production build SHALL wrap the Next.js config with `withSentryConfig` from `@sentry/nextjs/config`, upload source maps when `SENTRY_AUTH_TOKEN` is set, and expose the `/monitoring` tunnel route.

#### Scenario: Build without auth token
- **WHEN** `pnpm build` runs without `SENTRY_AUTH_TOKEN`
- **THEN** the build succeeds and skips the source map upload
