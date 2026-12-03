## Why

Authentication runs on `next-auth` 5 (Auth.js), which never left beta and is now in security-only maintenance under the Better Auth team. Its WebAuthn provider is pinned to `@simplewebauthn/server` v9, so the security update to v13 (Dependabot PR #20, GHSA-6hxq-p678-4hr2) cannot be applied without breaking passkey sign-in. Moving to Better Auth puts authentication on an actively developed library whose passkey plugin already uses `@simplewebauthn` v13. See `docs/decisions/0001-replace-authjs-with-better-auth.md`.

## What Changes

- **BREAKING** Replace `next-auth` and `@auth/prisma-adapter` with `better-auth` (Prisma adapter) and `@better-auth/passkey`.
- Email sign-in moves from the Auth.js Nodemailer provider to the Better Auth magic link plugin; the custom verification email and the `MAIL_REGISTRATION_ENABLED` gate stay.
- Authentik moves from the Auth.js Authentik provider to the Better Auth generic OAuth plugin (OIDC discovery); the avatar sync on sign-in stays.
- Passkey sign-in and registration move to the Better Auth passkey plugin. The custom passkey tRPC router shrinks to the rules the plugin does not cover (fresh sign-in window, per-user limit, vendor display); Auth.js's `register` action guard is removed because the plugin only registers passkeys for signed-in users.
- **BREAKING** Database migration of the auth tables (`User`, `Account`, `Session`, `VerificationToken`, `Authenticator`) to the Better Auth schema, including a conversion of existing passkeys so users keep them.
- **BREAKING** All users are signed out once after the deployment (session tokens change format).
- **BREAKING** The Authentik redirect URI changes from `/api/auth/callback/authentik` to the Better Auth callback path; operators must update it in Authentik.
- Server and client session access goes through one `auth()` helper and a Better Auth client; `SessionProvider`, `signIn` and `signOut` from `next-auth/react` are removed.
- `@simplewebauthn/types` is removed (types ship with `@simplewebauthn/server` v13). Dependabot PR #20 is closed as superseded.

## Capabilities

### New Capabilities
- `authentication`: Sign-in providers (email magic link, Authentik, passkey), registration gate, disabled-user blocking, session contents, sign-out, and keeping existing accounts and passkeys across the library switch.

### Modified Capabilities
- `passkey-login`: The "no account creation via passkey" rule no longer refers to the Auth.js `register` action; it is enforced by Better Auth's session requirement for registration.

`passkey-management` and `user-profile` keep their behavior. These capabilities come from the implemented but not yet archived change `add-passkey-login`, which must be archived before this change.

## Impact

- **Dependencies**: add `better-auth`, `@better-auth/passkey`; remove `next-auth`, `@auth/prisma-adapter`, `@simplewebauthn/types`; `@simplewebauthn/browser` and `@simplewebauthn/server` move to v13 or are dropped where the plugin covers them.
- **Database**: Prisma schema and a SQLite data migration for all auth tables; backup required before deployment.
- **Auth code**: `src/server/auth/*`, `src/app/api/auth/[...nextauth]/route.ts` (replaced by a Better Auth handler), `src/server/api/routers/passkey.ts`, `src/server/api/routers/admin/userManagement.ts` (`revokeAllPasskeys`).
- **Session callers**: about 30 files that call `auth()` or `useSession`, mainly pages, API routes, the tRPC context and `Providers.tsx`.
- **UI**: sign-in page, profile passkey section, user menu (sign-out).
- **Env and ops**: `AUTH_SECRET`/`AUTH_URL` mapping to Better Auth settings, new Authentik redirect URI, Docker README.
- **Docs**: decision record, CHANGELOG.
