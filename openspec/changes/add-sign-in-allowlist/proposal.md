## Why

Today any email address can request a magic link, and `MAIL_REGISTRATION_ENABLED=false` only stops the account creation after the link is clicked: the mail is still sent. Authentik and passkeys have no address check at all. Self-hosters need a way to restrict who can sign in to known addresses or domains (e.g. `*@draab.at`), across every sign-in method.

## What Changes

- New env var `AUTH_EMAIL_ALLOWLIST`: a comma-separated list of email addresses or patterns with `*` as wildcard (e.g. `daniel@draab.at,*@draab.at,tester*@draab.at`). Unset means `*` (everyone allowed). Matching is case-insensitive and on the whole address.
- The app does not start when the value is empty, contains an empty entry, or contains an invalid entry.
- The allowlist applies in addition to `MAIL_REGISTRATION_ENABLED` and to every sign-in method:
  - **Magic link**: no mail is sent to an address that is not allowed. The visitor sees the normal "check your inbox" message. The server logs a warning that a blocked request happened, without the address.
  - **Authentik**: no user is created and no session is returned; the sign-in page shows the existing "access denied" error.
  - **Passkey**: no session is returned for a user whose stored email is not allowed; the existing "access denied" error is shown.
  - **Existing sessions**: a user whose email is not allowed (after the list was changed and the app restarted) gets no session on the next request.
- The admin settings page shows the allowlist read-only next to the email registration status.
- The admin tRPC query `admin.systemSettings.getRegistrationStatus` is renamed to `getEmailAuthSettings` and also returns the allowlist (only used by the admin settings page).

## Capabilities

### New Capabilities
- `admin-auth-settings`: the read-only display of the auth env settings (email registration, sign-in allowlist) on the admin settings page.

### Modified Capabilities
- `env-config`: new `AUTH_EMAIL_ALLOWLIST` var with default and startup validation.
- `authentication`: new sign-in allowlist requirement covering magic link, Authentik, passkey and existing sessions.

## Impact

- Code: `src/env.js`, new `src/server/auth/signInAllowlist.ts`, `src/server/auth/config.ts` (magic link wrapper, user and session create hooks), `src/server/auth/session.ts`, `src/server/api/routers/admin/systemSettings.ts`, `src/app/_components/settings/SystemSettingsSection.tsx`, `src/messages/{en,de}.json`.
- Config/docs: `.env.example`, `CHANGELOG.md`, decision record `docs/decisions/0009-sign-in-allowlist.md`.
- Tests: unit tests for parser and matcher, env parsing, hooks and session; e2e config sets an allowlist; e2e tests for the admin display and for a blocked existing session.
- Operations: an admin whose address is not on the list is locked out after a restart. Default `*` keeps existing deployments unchanged.
- No new dependencies.
