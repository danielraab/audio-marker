## 1. Upgrade

- [x] 1.1 Bump `zod` to `^4.6.7` and update the lockfile (from Dependabot PR #44)
- [x] 1.2 Use boolean defaults for `AUTH_PASSKEY_DISABLED`, `MAIL_REGISTRATION_ENABLED` and `REQUIRE_AUTH_FOR_PUBLIC_CONTENT` in `src/env.js`
- [x] 1.3 Add `src/env.test.ts` for defaults and parsing of the boolean flags

## 2. Documentation

- [x] 2.1 Add decision record `docs/decisions/0006-upgrade-zod-4.md`
- [x] 2.2 Add a changelog entry

## 3. Verification

- [x] 3.1 `make check` and `make test-ci` pass
- [x] 3.2 `make test-e2e` passes
