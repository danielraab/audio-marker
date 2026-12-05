## 1. Setup

- [x] 1.1 Create branch `feat/sign-in-allowlist` from `master`
- [x] 1.2 Write decision record `docs/decisions/0009-sign-in-allowlist.md` (context, decision, alternatives, consequences incl. Authentik email trust, admin lockout, timing)

## 2. Allowlist parser and matcher

- [x] 2.1 Add `src/lib/emailAllowlist.js` (JSDoc-typed) with `parseEmailAllowlist` (split, trim, lower-case, validate, throw naming the invalid entry) and `createEmailMatcher` (compiles entries once; anchored, case-insensitive, escaped, `*` → `.*`)
- [x] 2.2 Add `src/lib/emailAllowlist.test.ts`: valid lists, trimming and case, empty value, blank value, empty entry, trailing comma, no `@`, two `@`, empty local or domain, invalid characters; matching examples from the spec (`*@draab.at` vs `anna@evildraab.at` and `anna@draab.at.evil.com`, `tester*@draab.at`, `*`, regex metacharacters taken literally)

## 3. Env config

- [x] 3.1 Add `AUTH_EMAIL_ALLOWLIST` to `src/env.js`: required `z.string()` with `superRefine` using `parseEmailAllowlist`, `runtimeEnv` value `process.env.AUTH_EMAIL_ALLOWLIST ?? "*"`
- [x] 3.2 Extend `src/env.test.ts`: unset → `*`; valid list kept; `""`, `"  "`, empty entry and invalid entry make env creation fail with `AUTH_EMAIL_ALLOWLIST` in the error
- [x] 3.3 Document the var in `.env.example` (syntax, examples, broad-pattern warning, admin-lockout warning, applies to all sign-in methods) and in the `docker/README.Docker.md` env table

## 4. Enforcement in auth

- [x] 4.1 Add `src/server/auth/signInAllowlist.ts` with memoized `isSignInAllowed(email)` (parses `env.AUTH_EMAIL_ALLOWLIST`, throws on invalid value) `checkSignIn(email, step)` (logs blocked attempts via `console.warn` without email or domain) and the `allowlistedMagicLink(send)` wrapper
- [x] 4.2 Add `src/server/auth/signInAllowlist.test.ts`: default allows all, restricted list, invalid raw value throws on first check, log output never contains the email or domain
- [x] 4.3 Wrap `sendMagicLink` in `src/server/auth/config.ts`: not allowed → `logBlockedSignIn("magic-link")` and return without sending
- [x] 4.4 Add `databaseHooks.user.create.before` check: not allowed → log and return `false` (keep the existing empty-name handling); map the resulting OAuth error `unable_to_create_user` to `accessDenied` in `src/lib/signInError.ts`
- [x] 4.5 Extend `databaseHooks.session.create.before`: refuse the session when the stored email is not allowed (next to the `isDisabled` check) and log it via `checkSignIn`; the existing disabled-user log line stays unchanged
- [x] 4.6 Extend `toSession()` in `src/server/auth/session.ts` to return `null` when the user's email is not allowed; extend `session.test.ts`
- [x] 4.7 Extract the hook decisions into testable functions where needed and add unit tests (magic link wrapper sends or skips; user create refused; session refused for disabled or not allowed)

## 5. Admin settings

- [x] 5.1 Rename `getRegistrationStatus` to `getEmailAuthSettings` in `src/server/api/routers/admin/systemSettings.ts`, returning `{ registrationEnabled, emailAllowlist }`; keep `requireAdmin`; add/extend router tests incl. non-admin rejection
- [x] 5.2 Using the `frontend-design` skill, add the allowlist row to the Authentication card in `SystemSettingsSection.tsx`: status chip ("All allowed"/"Restricted"), entries as monospace chips, env hint
- [x] 5.3 Add `GeneralSettings.authSettings.emailAllowlist` texts to `src/messages/en.json` and `src/messages/de.json`

## 6. E2E

- [x] 6.1 Set `AUTH_EMAIL_ALLOWLIST` in `playwright.config.ts` (e.g. `e2e-*@example.com`) and add a seeded user outside the list with a session in `e2e/prepare.ts` / `e2e/support/fixture.ts`
- [x] 6.2 E2E test: the blocked user's existing session is not accepted (page shows the signed-out view)
- [x] 6.3 E2E test: admin system settings show "Restricted" and the configured entries

## 7. Exit on invalid configuration

- [x] 7.1 Add `src/server/startupCheck.ts` with `exitOnInvalidConfig()` (imports env, parses the allowlist, on failure writes the error to stderr and calls `process.exit(1)`) and unit tests
- [x] 7.2 Call it first in `register()` of `src/instrumentation.ts` for the Node.js runtime (dynamic import)
- [x] 7.3 Verify with the standalone server (`node .next/standalone/server.js`): an invalid allowlist exits with code 1, a valid one starts

## 8. Specs, docs and verification

- [x] 8.1 Add the changelog entry under `[Unreleased]` → `Added` in `CHANGELOG.md`
- [x] 8.2 Update the changelog entry: an invalid value stops the server at startup
- [x] 8.3 Run `make check`, `make test-ci` and `make test-e2e`; fix everything until green
