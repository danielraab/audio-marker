# 0009: Sign-in allowlist for all sign-in methods

- **Status**: Accepted
- **Date**: 2026-12-05
- **Change**: `openspec/changes/add-sign-in-allowlist`

## Context

Self-hosted instances need to restrict who can sign in to known addresses or domains. The existing gates do not do that:

- `MAIL_REGISTRATION_ENABLED=false` is checked by Better Auth only when a magic link is opened. The magic-link mail is still sent to any address that is entered.
- Authentik and passkey sign-in have no address check. Only disabled users are blocked, through the session create hook and `toSession()`.

## Decision

Add the env var `AUTH_EMAIL_ALLOWLIST`: comma-separated addresses or patterns with `*` as the only wildcard. Matching is on the whole address and ignores case. Unset means `*`. An empty value, an empty entry or an invalid entry stops the app at startup.

The allowlist is a cross-cutting access-control layer, checked at four points:

1. A wrapper around `sendMagicLink`: no mail to addresses that are not allowed. The response stays the same, so visitors cannot probe the list through the UI.
2. `databaseHooks.user.create.before`: no user rows for sign-ins that are not allowed (OAuth).
3. `databaseHooks.session.create.before`: no session for every sign-in method, using the existing "access denied" error.
4. `toSession()`: existing sessions end once a user is no longer allowed.

The parser lives in one plain JS module that `src/env.js` (loaded by `next.config.js`) and the auth code share. Blocked attempts are logged without the email address or domain.

## Alternatives considered

- **Mail-only allowlist (`MAIL_ALLOWLIST`)**: rejected. Authentik and passkey users outside the list could still sign in.
- **Better Auth `hooks.before` per endpoint**: rejected. The email is not known before the OAuth callback or the passkey verification. The database hooks see the resolved user for every method.
- **Allowlist in the database, editable by admins**: rejected (YAGNI). The other auth settings are env-configured, and env needs no migration and no UI for editing.
- **Regex patterns**: rejected. `*` covers the use cases (single address, domain, prefix) and is harder to get wrong.
- **Treat an empty value as `*`**: rejected. An empty value is more likely a mistake than a wish to allow everyone, so the app should not start.

## Consequences

- Positive: one place to restrict sign-in for all methods. Magic-link mails are no longer sent to unknown addresses. The default `*` keeps existing deployments unchanged.
- Negative: an admin who leaves out their own address is locked out until the env var is fixed and the app is restarted. This is documented in `.env.example`; there is no startup check.
- Risk: the check matches the email Authentik returns. If users can change their email in Authentik, the allowlist is only as strong as Authentik's email handling.
- Risk: blocked magic-link requests answer faster (no SMTP round trip), which could in theory reveal whether an address is allowed. This was accepted.
