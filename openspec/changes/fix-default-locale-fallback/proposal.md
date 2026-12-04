## Why

`src/i18n/request.ts` reads `process.env.DEFAULT_LOCALE` directly and skips the validated env in `src/env.js`, which defaults it to `"en"`. When `DEFAULT_LOCALE` is not set (the shipped `docker/docker-compose.yml` does not set it) and a visitor has no `locale` cookie, `getRequestConfig` returns no locale, and every page fails with a 500 ("No locale was returned from `getRequestConfig`"). This turned up while testing the Docker image for the Prisma 7 upgrade.

## What Changes

- Take the default locale from the validated `env.DEFAULT_LOCALE` (default `"en"`, invalid values are rejected at startup) instead of `process.env`.
- Keep English as the last fallback when the env is not validated (`next build` with `SKIP_ENV_VALIDATION`). Use one constant for this and for the existing English message fallback.
- Extract the locale resolution (cookie → default → English) into a pure function and unit-test it.

## Capabilities

### New Capabilities
- `localization`: how the UI locale of a request is chosen (cookie, configured default, English fallback).

### Modified Capabilities
<!-- None -->

## Impact

- **Code**: `src/i18n/request.ts`, a new unit test, a changelog entry.
- **Deployments**: installations without `DEFAULT_LOCALE` work again for visitors without a locale cookie. An unsupported `DEFAULT_LOCALE` value (e.g. `fr`) now stops the app at startup through env validation, instead of failing on every request.
