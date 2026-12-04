## 1. Fix

- [x] 1.1 Extract `resolveLocale(cookieLocale, defaultLocale)` and `FALLBACK_LOCALE` in `src/i18n/request.ts`; use them for the locale and for the message fallback
- [x] 1.2 Pass `env.DEFAULT_LOCALE` from `~/env` instead of `process.env.DEFAULT_LOCALE`

## 2. Tests

- [x] 2.1 Unit tests for `resolveLocale`: unset default, configured default, cookie wins, unsupported cookie, unsupported default
- [x] 2.2 Check that `DEFAULT_LOCALE=fr` fails env validation

## 3. Docs and verification

- [x] 3.1 Changelog entry under Fixed
- [x] 3.2 `make check`, `make test-ci` and `make test-e2e` pass
- [x] 3.3 Production server without `DEFAULT_LOCALE` and without a cookie renders pages (no 500)
