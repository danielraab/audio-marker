## 1. Preparation

- [x] 1.1 Archive the change `add-passkey-login` so its specs become the baseline
- [ ] 1.2 Answer the open questions in design.md: account rows for magic link users, `@better-auth/passkey` storage encoding, passkey registration endpoint paths, `overrideUserInfo` behavior for existing users
- [ ] 1.3 Count production users without email (abort criterion for the data migration)

## 2. Dependencies and schema

- [ ] 2.1 Add `better-auth` and `@better-auth/passkey`; remove `next-auth`, `@auth/prisma-adapter`, `@simplewebauthn/types`, and `@simplewebauthn/server`/`browser` if no code imports them directly anymore
- [ ] 2.2 Generate the Better Auth Prisma models and merge them into `prisma/schema.prisma` with the app fields (`isAdmin`, `isDisabled`, `freshAuthAt`, passkey `lastUsedAt`), and update relations to `Audio`, `Playlist`, `LegalInformation`
- [ ] 2.3 Write the Prisma migration that copies `User`, `Account` and `Authenticator` into the new tables (including the base64 to base64url conversion) and drops the old auth tables
- [ ] 2.4 Add tests that run the migration on a fixture database with users, Authentik accounts, email accounts and passkeys created in the current format, and check the converted rows

## 3. Server auth

- [ ] 3.1 Create the Better Auth instance in `src/server/auth/config.ts` with the Prisma adapter, magic link (custom email, `disableSignUp` from `MAIL_REGISTRATION_ENABLED`), generic OAuth for Authentik, passkey (relying party from `passkeyConfig`), `customSession` and `nextCookies`
- [ ] 3.2 Add the disabled-user block (`databaseHooks.session.create.before` and `customSession`)
- [ ] 3.3 Add the after-hook that sets `freshAuthAt` for email and Authentik sign-ins, and the after-hook that sets passkey `lastUsedAt`
- [ ] 3.4 Add the before-hook on passkey registration that enforces the fresh sign-in window and `MAX_PASSKEYS_PER_USER`
- [ ] 3.5 Move the Authentik avatar sync to the generic OAuth profile mapping
- [ ] 3.6 Rewrite `src/server/auth/index.ts` to export a cached `auth()` that returns today's session shape
- [ ] 3.7 Replace `src/app/api/auth/[...nextauth]/route.ts` with `src/app/api/auth/[...all]/route.ts` using `toNextJsHandler`; delete `registrationGuard.ts` and its test
- [ ] 3.8 Update `src/env.js` for `BETTER_AUTH_SECRET`/`BETTER_AUTH_URL` with fallbacks to `AUTH_SECRET`/`AUTH_URL`
- [ ] 3.9 Adapt `signInProviders.ts` to list the configured Better Auth providers for the sign-in page

## 4. API and callers

- [ ] 4.1 Reduce the tRPC `passkey` router to `list` (with vendor) and adapt `rename`/`delete`, or replace both with plugin endpoints; drop `credentials.ts` if unused
- [ ] 4.2 Point admin `revokeAllPasskeys` to the new `passkey` table
- [ ] 4.3 Update the tRPC context and all server call sites of `auth()` (pages, API routes, `admin/utils.ts`) to the new helper and types
- [ ] 4.4 Update `src/types` and any code that uses `next-auth` types

## 5. Client

- [ ] 5.1 Add `src/lib/auth-client.ts` with the Better Auth client and plugins
- [ ] 5.2 Remove `SessionProvider` from `Providers.tsx`; switch `useSession`, `signIn` and `signOut` call sites to `authClient`
- [ ] 5.3 Update `SignInPage.tsx` (magic link, Authentik, passkey sign-in, error messages from Better Auth error codes)
- [ ] 5.4 Update `PasskeySection.tsx` to register through `authClient.passkey.addPasskey`
- [ ] 5.5 Use the `frontend-design` skill to check the changed sign-in and profile UI

## 6. Tests and verification

- [ ] 6.1 Update the existing auth and passkey unit tests to the new modules; add tests for the hooks (disabled user, fresh window, registration limit, registration gate)
- [ ] 6.2 Run `make test-ci` and `make check` until green
- [ ] 6.3 Manually test on a local HTTPS setup: email sign-in, registration gate, Authentik sign-in, sign-in with a passkey migrated from the old schema, adding a passkey, sign-out, admin revoke, disabled user

## 7. Docs and release

- [ ] 7.1 Update `docker/README.Docker.md`, `docker/docker-compose.yml` and `.env.example` (env names, new Authentik redirect URI, backup before upgrade)
- [ ] 7.2 Add a CHANGELOG entry with the breaking changes (forced sign-out, Authentik redirect URI, env names)
- [ ] 7.3 Update the decision record status to "Accepted, implemented"; close Dependabot PR #20 with a link to the merged PR
