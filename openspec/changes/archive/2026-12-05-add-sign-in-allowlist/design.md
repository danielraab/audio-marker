## Context

Sign-in runs on Better Auth with three methods: magic link (when `EMAIL_SERVER_HOST` is set), Authentik via generic OAuth, and passkeys. The gates that exist today:

- `MAIL_REGISTRATION_ENABLED` → `magicLink({ disableSignUp })`. Better Auth checks it only in `GET /magic-link/verify`; `POST /sign-in/magic-link` always creates a token, calls `sendMagicLink` and returns `{ status: true }`. So the mail goes out even when registration is closed.
- Disabled users → `databaseHooks.session.create.before` returns `false` (covers all three methods) and `toSession()` returns `null` for existing sessions. A refused session maps to the `accessDenied` sign-in error (`failed_to_create_session` for OAuth redirects, `UNABLE_TO_CREATE_SESSION` for passkeys, see `src/lib/signInError.ts`).

Env vars are validated with t3-env in `src/env.js`, which `next.config.js` imports as plain JS. `emptyStringAsUndefined: true` turns `VAR=""` into `undefined`. Docker builds run with `SKIP_ENV_VALIDATION=1`.

## Goals / Non-Goals

**Goals:**
- One allowlist that applies to every sign-in method and to existing sessions.
- No mail to addresses that are not allowed, without telling the visitor.
- Invalid configuration fails at startup, never silently opens sign-in.
- No email addresses in logs.
- Admins can see the active allowlist.

**Non-Goals:**
- Editing the allowlist in the UI or storing it in the database.
- A startup warning when no admin matches the list (documented in `.env.example` instead).
- Checking whether Authentik verified the email it returns.
- Regex or other pattern syntax beyond `*`.

## Decisions

### 1. Enforcement points: reuse the disabled-user hooks, plus two guards

```
            magic link            Authentik (OAuth)          passkey
                │                        │                       │
   ① sendMagicLink wrapper              │                       │
     not allowed → warn, return         │                       │
                ▼                        ▼                       │
   ② databaseHooks.user.create.before  (new users)              │
     not allowed → warn, return false                            │
                ▼                        ▼                       ▼
   ③ databaseHooks.session.create.before  (disabled OR not allowed → false)
   ④ toSession()                           (disabled OR not allowed → null)
```

- ① keeps the magic-link response identical (`{ status: true }`), so the visitor sees the normal confirmation and cannot tell whether the address is on the list. The wrapper lives in `config.ts`, so `verificationEmail.ts` keeps rendering and sending only.
- ② prevents user rows for OAuth sign-ins that are not allowed. Without it the user would be created and only the session refused.
- ③ is the single gate for all methods, including a magic link sent before the list was tightened. It reuses the existing `accessDenied` error mapping, so no new UI error is needed. ② makes the OAuth callback redirect with `unable_to_create_user`, which is added to that mapping.
- ④ ends existing sessions the same way as for disabled users. `toSession` receives the user's stored email, so it needs no extra query.

Alternative: a Better Auth `hooks.before` middleware per endpoint path. Rejected: it would need to know the request shape of every endpoint (email in body for magic link, unknown before the callback for OAuth, unknown before verification for passkey). The database hooks see the resolved user for every method.

### 2. The parser lives in a plain JS module shared by env validation and the matcher

`src/lib/emailAllowlist.js` (JSDoc-typed; `checkJs` is on) exports:
- `parseEmailAllowlist(value: string): string[]`: splits on `,`, trims, lower-cases and validates each entry, and throws an `Error` that names the first invalid entry.
- `createEmailMatcher(entries: string[]): (email: string) => boolean`: entries are compiled once to anchored, case-insensitive regexes. All regex metacharacters are escaped and `*` becomes `.*`. `*` alone short-circuits to `true`.

Entry rule: `*`, or `<local>@<domain>`, where `local` matches `[a-z0-9.!#$%&'+/=?^_`{|}~*-]+` and `domain` matches `[a-z0-9.*-]+` (after lower-casing).

`env.js` must stay plain JS because `next.config.js` imports it directly, so the shared module is JS rather than TS. Alternative: duplicate the validation in `env.js` and the TS module. Rejected (DRY: two rules that drift apart).

`src/server/auth/signInAllowlist.ts` exposes `isSignInAllowed(email)`. It parses `env.AUTH_EMAIL_ALLOWLIST` once (memoized) and `checkSignIn(email, step)`, which logs blocked attempts in one place, so the no-email rule is enforced there. `allowlistedMagicLink(send)` wraps `sendMagicLink`.

### 3. Env schema: `""` must fail although `emptyStringAsUndefined` is on

```js
// server
AUTH_EMAIL_ALLOWLIST: z.string().superRefine(/* parseEmailAllowlist, issue on throw */),
// runtimeEnv
AUTH_EMAIL_ALLOWLIST: process.env.AUTH_EMAIL_ALLOWLIST ?? "*",
```

- Unset → `"*"` (default, applied in `runtimeEnv` instead of zod `.default`).
- `""` → turned into `undefined` by `emptyStringAsUndefined` → the required `z.string()` fails and t3-env names the var.
- `"  "`, `"a@b.at,,c@d.at"`, `"foo"` → `superRefine` fails with the parser message.

The env value stays the validated **string**, not the parsed array. Under `SKIP_ENV_VALIDATION` t3-env returns the raw value, so `signInAllowlist.ts` parses it itself. An invalid value then throws on the first check (fail closed), and the result does not depend on whether validation ran.

Alternative: zod `.transform` to `string[]`. Rejected: with skipped validation the consumer would get a string where it expects an array.

### 4. The server exits on invalid configuration at startup

t3-env throws when `src/env.js` is first imported. `next start` imports it through `next.config.js`, but the standalone server used in Docker (`node server.js`) has the config built in and imports `env.js` only through the instrumentation hook. Next.js logs the hook error and keeps serving every request with 500.

`register()` in `src/instrumentation.ts` therefore first runs `exitOnInvalidConfig()` (`src/server/startupCheck.ts`) for the Node.js runtime. It imports the env and parses the allowlist through `getEmailAllowlist()`, so it also catches an invalid allowlist under `SKIP_ENV_VALIDATION`. On failure it writes `❌ Invalid configuration, the app does not start: <message>` to stderr and calls `process.exit(1)`. The module is imported dynamically in the Node.js branch, so `process.exit` never reaches the edge bundle.

This stops the server for every invalid env var, not only the allowlist. That is intended: a half-running server that fails every request is never useful.

Alternative: check only in the auth code on first use. Rejected: the server would keep running and fail every sign-in.

### 5. Matching uses the stored user email

For ③ and ④ the check uses the email stored in the app's `User` table. For ① it is the address entered; for ② it is the email from the Authentik profile. This keeps the rule consistent per user, and a passkey user cannot get around it.

### 6. Admin settings: rename the query, show the list as chips

`admin.systemSettings.getRegistrationStatus` becomes `getEmailAuthSettings` and returns `{ registrationEnabled, emailAllowlist: string[] }` (parsed entries). The procedure keeps `requireAdmin`. Only `SystemSettingsSection.tsx` calls it.

The UI adds a second row to the existing "Authentication" card, in the style of the registration row: title, description, a status chip ("All allowed" / "Restricted"), entries as monospace chips, and an env hint. It is built with the `frontend-design` skill and HeroUI v3 components. New `en`/`de` texts go under `GeneralSettings.authSettings.emailAllowlist`.

## Risks / Trade-offs

- [Admin locks themselves out by omitting their own address] → `.env.example` and the Docker README warn about it. Recovery is to fix the env var and restart, and no data is lost.
- [Response timing reveals whether an address is allowed: no SMTP round trip when blocked] → accepted. The allowlist is not a secret worth protecting at that level.
- [Better Auth still stores a magic-link verification row for blocked requests] → accepted. It expires after 5 minutes and is never sent.
- [Authentik returns an email the user can change there] → the allowlist is only as strong as the IdP's email handling. Documented in the decision record.
- [A broad pattern such as `*draab.at` also matches `x@evildraab.at`] → documented with examples in `.env.example`. Patterns stay simple on purpose.
- [Better Auth changes the error code of a refused session] → existing `signInError` tests and the e2e blocked-session test catch it.

## Migration Plan

- Default `*` keeps every existing deployment unchanged. No database migration.
- Rollback: remove the variable or set it to `*`, then restart.
