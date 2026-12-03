## Context

Authentication uses `next-auth` 5.0.0-beta.32 with the Prisma adapter, database sessions on SQLite and three providers: Nodemailer (magic link with a custom email), Authentik (OIDC) and Passkey (WebAuthn, behind `experimental.enableWebAuthn`). Custom logic lives in Auth.js callbacks and events:

- `signIn` callback: blocks disabled users, syncs the Authentik avatar, blocks new email users unless `MAIL_REGISTRATION_ENABLED`.
- `session` callback: blocks disabled users and whitelists the session fields, including `passkeyAddableUntil` derived from `Session.freshAuthAt`.
- `events.signIn`: sets `freshAuthAt` on the newest session for email and Authentik sign-ins.
- Adapter override: `updateAuthenticatorCounter` also sets `lastUsedAt`.
- Passkey registration runs in our own tRPC router with `@simplewebauthn/server` v9, because Auth.js's built-in registration cannot enforce the fresh sign-in window, the limit of 10 passkeys, or AAGUID storage. A route guard blocks Auth.js's own `register` action.

Auth.js's WebAuthn code depends on the `@simplewebauthn` v9 API, so v13 cannot be installed. Better Auth's passkey plugin uses v13. The decision record is `docs/decisions/0001-replace-authjs-with-better-auth.md`.

The change `add-passkey-login` is implemented but not archived; it must be archived first so that its specs are the baseline.

## Goals / Non-Goals

**Goals:**
- Same sign-in options and rules as today, on `better-auth` and `@better-auth/passkey`.
- Keep every user, Authentik link and passkey across the migration.
- Keep session access in app code to one `auth()` server helper and one client module.
- Remove `next-auth`, `@auth/prisma-adapter` and `@simplewebauthn/types`, and close Dependabot PR #20.

**Non-Goals:**
- New sign-in methods (password, social providers, 2FA).
- Moving from database sessions to stateless sessions.
- Changing the passkey rules (window, limit, vendor display) or the profile UI.
- Supporting databases other than SQLite.

## Decisions

### 1. Better Auth with the Prisma adapter and plugins
Use `betterAuth({ database: prismaAdapter(db, { provider: "sqlite" }), plugins: [magicLink, genericOAuth, passkey, nextCookies] })` in `src/server/auth/config.ts`.
- Alternative: stay on Auth.js and wait for v13 support. Rejected: Auth.js only gets security fixes, so that support may never come.
- Alternative: hosted identity (Clerk, WorkOS). Rejected: the app is self-hosted with SQLite, and users already use Authentik.

### 2. Adopt the Better Auth table and field names
Generate the Prisma models with `npx @better-auth/cli generate`, then add app fields (`isAdmin`, `isDisabled` as `user.additionalFields` with `input: false`; `freshAuthAt` on `session`; `lastUsedAt` on `passkey`).
- Alternative: keep the Auth.js column names through the `fields` mapping. Rejected: the types also differ (`emailVerified` boolean, verification ID, account token fields). A partial mapping would keep both naming styles alive forever.

### 3. One SQL data migration inside a Prisma migration
A single Prisma migration creates the new tables, copies data, and drops the old ones:
- `User` → `user`: `emailVerified` becomes `emailVerified IS NOT NULL`. `name` stays nullable in the database: Better Auth sends an empty name for magic link sign-ups, which a `user.create.before` hook stores as `null`, so existing data and the admin UI keep their meaning. `createdAt`/`updatedAt` are set to the migration time.
- `Account` → `account`: `provider`/`providerAccountId` become `providerId`/`accountId`, and the token fields move to camelCase. Rows with `provider = 'passkey'` are dropped because the passkey table now links credentials to users. Rows with `provider = 'nodemailer'` are dropped: Better Auth's magic link links users by email and does not use account rows.
- `Authenticator` → `passkey`: `credentialID` is converted from standard base64 to base64url without padding in SQL (`replace(replace(rtrim(x,'='),'+','-'),'/','_')`), which is what `@simplewebauthn/server` v13 returns as `credential.id`. `credentialPublicKey` is copied unchanged to `publicKey`: the plugin also stores standard base64 with padding. `label` → `name`, `credentialDeviceType` → `deviceType`, `credentialBackedUp` → `backedUp`; `counter`, `transports`, `aaguid`, `createdAt` and `lastUsedAt` are carried over.
- `Session` and `VerificationToken` are dropped and recreated empty. Sessions cannot be carried over because Better Auth signs its cookie differently.
- Alternative: a TypeScript migration script. Rejected: it would run outside `prisma migrate deploy`, which the Docker entrypoint already runs. Switch to a script only if a conversion cannot be done in SQL.

### 4. Fresh sign-in window in the session create hook
`databaseHooks.session.create.before(session, ctx)` receives the endpoint context. When `ctx.path` is `/magic-link/verify` or `/callback/:id` (OAuth callback), the hook returns `{ data: { freshAuthAt: new Date() } }`. Passkey sign-in (`/passkey/verify-authentication`) does not set it. The `auth()` helper derives `passkeyAddableUntil` from it exactly as today, through `getPasskeyAddableUntil`.
- Alternative: Better Auth's last-login-method data. Rejected: it does not mark the session itself, so a later passkey sign-in on another device would open the window.

### 5. Disabled users and the registration gate in database hooks
- `databaseHooks.session.create.before` rejects the session when the user is disabled. The `auth()` helper also returns no session for disabled users, so users disabled mid-session are logged out.
- `magicLink({ disableSignUp: !env.MAIL_REGISTRATION_ENABLED })` replaces the `signIn` callback check.
- The avatar sync reads the `picture` claim from the Authentik ID token. Auth.js used the ID token claims as the OIDC profile, so the claim is known to be there. It runs in `databaseHooks.account.create.after` and `account.update.after` for `providerId = "authentik"`; Better Auth updates the account tokens on every sign-in. `overrideUserInfo` is not used, because it would also overwrite `name` and `email` on every sign-in.
- Alternative: the admin plugin's ban fields. Rejected: `isDisabled` is already used by the admin UI and data model. Switching would add a second concept for the same thing.

### 6. Passkey plugin with our rules in front of it
- The plugin handles sign-in, registration options and verification, listing, rename and delete. `registration.requireSession` stays `true`, which replaces the Auth.js `register` guard.
- A `hooks.before` middleware on `/passkey/generate-register-options` and `/passkey/verify-registration` (exact paths to confirm) enforces `isRegistrationWindowOpen` and `MAX_PASSKEYS_PER_USER`.
- The tRPC `passkey` router keeps `list` (to add the vendor from the AAGUID) and drops `getRegistrationOptions`/`verifyRegistration`. The profile UI calls `authClient.passkey.addPasskey({ name })`.
- `lastUsedAt` is added to the plugin table through the plugin's `schema` option and set in `authentication.afterVerification`, using the base64url `credentialID` from the verification result.
- The plugin already wraps registration in `freshSessionMiddleware`. Our 5-minute window is stricter and stays.
- Alternative: keep our own registration router on `@simplewebauthn/server` v13. Rejected: that duplicates what the plugin does, and both would have to agree on the storage format.

### 7. Stable app-facing session API
- `src/server/auth/index.ts` exports `auth()`, wrapped in React `cache`, which calls `auth.api.getSession({ headers: await headers() })` and maps the result to the same `Session` shape as today (`toSession`). Server call sites keep working with only import changes. The `customSession` plugin is not needed: only server code reads `passkeyAddableUntil`, and the client gets `isAdmin`/`isDisabled` through `inferAdditionalFields`.
- `src/lib/authClient.ts` exports `authClient` with the `inferAdditionalFields`, `magicLinkClient` and `passkeyClient` plugins (generic OAuth uses the core `signIn.social`). It replaces `next-auth/react` in `Providers.tsx`, `SignInPage.tsx`, `User.tsx` and the listen components.
- The route handler moves to `src/app/api/auth/[...all]/route.ts` with `toNextJsHandler(auth)`.

### 8. Environment
- `AUTH_SECRET` and `AUTH_URL` keep their names and are passed to Better Auth as `secret` and `baseURL`. No env changes for operators.
- `AUTH_PASSKEY_DISABLED` and the relying-party derivation in `passkey/config.ts` stay as they are.

## Risks / Trade-offs

- [Passkey conversion produces unusable credentials] → Test the conversion against fixture rows created with the current code. Run a manual sign-in test with a real authenticator on staging before release. Users can still sign in with email or Authentik and register a new passkey.
- [Authentik users not matched after migration] → Keep `accountId` equal to the old `providerAccountId` (OIDC `sub`) and `providerId = "authentik"`. Add a test that signs in an existing account.
- [Users without email violate Better Auth's required `email`] → The `NOT NULL` constraint makes the migration fail for such users (covered by a test). The Docker README documents a check to run before upgrading.
- [Everyone is signed out] → Accepted; announce it in the changelog.
- [Larger dependency on one vendor] → Better Auth is MIT-licensed open source and also maintains Auth.js, so the migration path stays documented either way.

## Migration Plan

1. Archive `add-passkey-login`.
2. Implement on `feat/migrate-to-better-auth`, including the Prisma migration and tests for the data conversion.
3. Before deploying: back up the SQLite file (`/app/data/db.sqlite`).
4. Deploy. The container entrypoint runs `prisma migrate deploy`.
5. Smoke test: email sign-in, Authentik sign-in, passkey sign-in with an existing passkey, adding a passkey, admin revoke.
6. Rollback: redeploy the previous image and restore the SQLite backup. The migration is not reversible in place, because old tables are dropped.

## Resolved Questions

- Magic link account rows: the plugin only creates a `user` (with `emailVerified: true`); no `account` row. `nodemailer` accounts are dropped.
- Passkey storage: `credentialID` is base64url without padding, `publicKey` is standard base64 with padding (`@better-auth/utils` `base64.encode`).
- Passkey registration endpoints: `/passkey/generate-register-options` and `/passkey/verify-registration`; sign-in uses `/passkey/generate-authenticate-options` and `/passkey/verify-authentication`.
- `overrideUserInfo` overwrites `name`, `image` and `email` on every sign-in, so it is not used (see decision 5).
- OAuth callback path: `/callback/:id`, so the Authentik redirect URI stays `/api/auth/callback/authentik`.
- `better-call` declares a peer dependency on `zod ^4`; the app uses zod 3.25. Better Auth's own code uses its bundled zod 4; build, tests and the smoke test run without errors, so the zod upgrade stays a separate dependency update.
