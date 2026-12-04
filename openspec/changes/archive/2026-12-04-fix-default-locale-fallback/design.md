## Context

`src/env.js` validates `DEFAULT_LOCALE` as `z.enum(["en", "de"]).default("en")`, but `src/i18n/request.ts` reads `process.env.DEFAULT_LOCALE` and casts it, so the default and the validation never apply. Without the variable and without a `locale` cookie, `normalizeLocale` returns `undefined` and next-intl throws on every page. The e2e server sets `DEFAULT_LOCALE: "en"` explicitly, so the suite never hit this.

## Goals / Non-Goals

**Goals:**
- Unset `DEFAULT_LOCALE` falls back to English, as `src/env.js` already intends.
- One source for the default, and a tested resolution order.

**Non-Goals:**
- Browser `Accept-Language` detection.
- Changing `docker-compose.yml`. With the fix the variable is optional.

## Decisions

### 1. Read `env.DEFAULT_LOCALE` from `~/env`
The zod schema becomes the single source of the default and of the allowed values. `request.ts` only runs on the server, where `~/env` is available.

### 2. English as the last fallback, shared with the message fallback
`next build` runs with `SKIP_ENV_VALIDATION`. Then `env` holds the raw values and the zod default does not apply. `resolveLocale` therefore falls back to `FALLBACK_LOCALE = "en"`, the same constant `loadMessages` uses for missing message files.
- *Alternative: only `env.DEFAULT_LOCALE`.* It works at runtime but leaves the skip-validation path undefined again.

### 3. Pure `resolveLocale(cookieLocale, defaultLocale)` with unit tests
Cookie, then configured default, then English. Unsupported values are skipped at each step.
- *Alternative: an e2e test.* The e2e server sets `DEFAULT_LOCALE: "en"` on purpose, because Next.js also loads a developer's `.env`, and `de` there would turn the whole suite German. Testing the unset case would need a second server for one assertion. The unit test covers the logic, and the Docker check covers the deployment.

## Risks / Trade-offs

- **[Startup now fails for `DEFAULT_LOCALE=fr`]** Before, every request failed instead. → A clear env error at startup is the better failure. Mention it in the changelog.
