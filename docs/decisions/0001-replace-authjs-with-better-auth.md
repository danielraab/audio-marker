# 0001: Replace Auth.js (next-auth) with Better Auth

- **Status**: Accepted, not implemented yet
- **Date**: 2026-12-03
- **Change**: `openspec/changes/migrate-to-better-auth`

## Context

Authentication runs on `next-auth` 5.0.0-beta.32 (Auth.js) with database sessions on SQLite and three sign-in methods: email magic link, Authentik (OIDC) and passkeys.

- `next-auth` 5 never left beta. Auth.js is now maintained by the Better Auth team and only gets security and urgent fixes.
- Auth.js's WebAuthn provider is built against the `@simplewebauthn/server` v9 API (`authenticator` parameter, `Uint8Array` credential IDs). v10 changed it to `credential` with base64url string IDs.
- Dependabot PR #20 raises `@simplewebauthn/server` to 13.3.2 to fix GHSA-6hxq-p678-4hr2 (Low, attestation certificate chain check in `verifyRegistrationResponse`). With v13 installed, Auth.js passkey sign-in fails at runtime. Typecheck cannot catch this because the failing code is in `node_modules`.
- The advisory has close to no impact here: our registration uses `attestationType: "none"` with no trust anchors. The blocking dependency is the real problem, because every future `@simplewebauthn` fix will hit the same wall.

## Decision

Replace `next-auth` and `@auth/prisma-adapter` with `better-auth`, using its Prisma adapter and these plugins: magic link, generic OAuth (Authentik), `@better-auth/passkey`, custom session and Next.js cookies. Migrate the auth tables, including existing passkeys, to the Better Auth schema.

## Alternatives considered

- **Stay on Auth.js, ignore major `@simplewebauthn` updates**: no work now, and the current advisory does not apply. Rejected as the long-term answer: Auth.js is in maintenance mode and v5 is still beta, so the pin may never be lifted.
- **Alias `@simplewebauthn/server` v13 for our own registration router only**: fixes the advisory in the only code path it affects. Rejected: two WebAuthn library versions side by side, ID format conversion between them, and the Auth.js dependency problem stays.
- **Hosted identity service (Clerk, WorkOS, Auth0)**: rejected. The app is self-hosted with SQLite and already uses Authentik as identity provider.

## Consequences

- Positive: actively maintained auth library; the passkey plugin uses `@simplewebauthn` v13; registration is built in, so our own WebAuthn registration code and the Auth.js `register` guard go away.
- Negative: one-time data migration of all auth tables, including a passkey format conversion. All users are signed out once. The Authentik redirect URI changes, and `AUTH_SECRET`/`AUTH_URL` are renamed (with fallbacks for one release).
- Risk: a wrong passkey conversion makes migrated passkeys unusable. Users can still sign in with email or Authentik and register a new passkey. The migration is tested against fixture data, and a database backup is required before deployment.
- Dependabot PR #20 is closed as superseded once the migration is merged.

## References

- [Migrating from Auth.js to Better Auth](https://better-auth.com/docs/guides/next-auth-migration-guide)
- [Better Auth passkey plugin](https://better-auth.com/docs/plugins/passkey)
- [Auth.js is now part of Better Auth](https://better-auth.com/blog/authjs-joins-better-auth)
- [GHSA-6hxq-p678-4hr2](https://github.com/MasterKale/SimpleWebAuthn/security/advisories/GHSA-6hxq-p678-4hr2)
