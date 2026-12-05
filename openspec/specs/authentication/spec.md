# authentication Specification

## Purpose

Signing in and out with Better Auth: configured providers (email magic link, Authentik, passkey), registration gate, sign-in allowlist, session contents, blocking of disabled users, and the data migration from Auth.js.

## Requirements

### Requirement: Sign-in providers
The system SHALL offer sign-in via email magic link when `EMAIL_SERVER_HOST` is set, via Authentik (OIDC) when `AUTH_AUTHENTIK_ID` is set, and via passkey when passkeys are enabled. The sign-in page SHALL show only the configured providers, and the Authentik button SHALL use `AUTH_AUTHENTIK_LABEL` as its label when set.

#### Scenario: Only email configured
- **WHEN** `EMAIL_SERVER_HOST` is set, `AUTH_AUTHENTIK_ID` is not set and passkeys are disabled
- **THEN** the sign-in page shows only the email sign-in form

#### Scenario: Email magic link sign-in
- **WHEN** an existing user requests a magic link and opens the link from the email before it expires
- **THEN** the user is signed in and redirected to the requested page

#### Scenario: Authentik sign-in
- **WHEN** a user completes the Authentik sign-in flow
- **THEN** the user is signed in, and an existing user with the same Authentik account is reused instead of creating a new one

### Requirement: Email registration gate
The system SHALL create new users via magic link only when `MAIL_REGISTRATION_ENABLED` is `true`.

#### Scenario: Registration disabled
- **WHEN** `MAIL_REGISTRATION_ENABLED` is not `true` and an unknown email address requests a magic link
- **THEN** no user is created and the visitor is not signed in

#### Scenario: Registration enabled
- **WHEN** `MAIL_REGISTRATION_ENABLED` is `true` and an unknown email address completes the magic link flow
- **THEN** a new user is created and signed in

### Requirement: Sign-in allowlist
The system SHALL allow sign-in only for users whose email address matches an entry of `AUTH_EMAIL_ALLOWLIST`, for every sign-in method and in addition to `MAIL_REGISTRATION_ENABLED` and the disabled-user check. An entry SHALL match when it equals the whole address case-insensitively, where `*` matches any sequence of characters, including none. Every other character SHALL match only itself. Server logs about blocked requests SHALL NOT contain the email address or its domain.

#### Scenario: Allowlist not set
- **WHEN** `AUTH_EMAIL_ALLOWLIST` is not set and any user signs in with any method
- **THEN** sign-in works as without the allowlist

#### Scenario: Pattern matching
- **WHEN** the allowlist is `daniel@draab.at,*@draab.at,tester*@draab.at`
- **THEN** `daniel@draab.at`, `Anna@Draab.at` and `tester1@draab.at` are allowed, and `anna@evildraab.at`, `anna@draab.at.evil.com` and `anna@example.com` are not

#### Scenario: Magic link for an address not on the list
- **WHEN** a visitor requests a magic link for an address that is not allowed
- **THEN** no email is sent, the visitor sees the same confirmation as for an allowed address, and the server logs a warning that a magic-link request was blocked by the allowlist

#### Scenario: Magic link for an allowed address
- **WHEN** a visitor requests a magic link for an allowed address
- **THEN** the email is sent and the registration gate applies as before

#### Scenario: Authentik sign-in with an address not on the list
- **WHEN** a user completes the Authentik sign-in flow with an email address that is not allowed
- **THEN** no user is created, no session is created, the sign-in page shows the access-denied error, and the server logs a warning without the address

#### Scenario: Passkey sign-in with an address not on the list
- **WHEN** a user whose stored email address is not allowed signs in with a passkey
- **THEN** no session is created, the sign-in page shows the access-denied error, and the server logs a warning without the address

#### Scenario: Existing session after the allowlist changed
- **WHEN** a user has an active session and the app is restarted with an allowlist that does not match the user's stored email address
- **THEN** the next session lookup for that user returns no session

### Requirement: Authentik avatar sync
The system SHALL set the user's image to the `picture` claim of the Authentik profile on every Authentik sign-in, and SHALL clear it when the claim is missing.

#### Scenario: Picture changed in Authentik
- **WHEN** a user signs in with Authentik and the profile picture differs from the stored image
- **THEN** the stored image is updated before the session is returned

### Requirement: Disabled users blocked
The system SHALL reject every sign-in of a disabled user and SHALL NOT return a session for a disabled user.

#### Scenario: Disabled user signs in
- **WHEN** a disabled user completes any sign-in method
- **THEN** no session is created and the sign-in page shows an error

#### Scenario: User disabled while signed in
- **WHEN** an admin disables a user who has an active session
- **THEN** the next session lookup for that user returns no session

### Requirement: Session contents
The session SHALL expose the user's `id`, `name`, `email`, `image`, `isAdmin` and `isDisabled`, and `passkeyAddableUntil`. It SHALL NOT expose the session token.

#### Scenario: Session read on the server
- **WHEN** a server component or tRPC procedure reads the session of a signed-in user
- **THEN** it receives the fields above with the user's current values

#### Scenario: Admin flag not settable by the user
- **WHEN** a user sends `isAdmin` or `isDisabled` in a sign-up or profile update request
- **THEN** the values are ignored

### Requirement: Fresh sign-in window
The system SHALL set `passkeyAddableUntil` to 5 minutes after a sign-in with email or Authentik, and SHALL set it to `null` for sessions created by passkey sign-in.

#### Scenario: Fresh email sign-in
- **WHEN** a user signs in with an email magic link
- **THEN** `passkeyAddableUntil` is 5 minutes after the sign-in time

#### Scenario: Passkey sign-in
- **WHEN** a user signs in with a passkey
- **THEN** `passkeyAddableUntil` is `null`

### Requirement: Sign-out
The system SHALL end the current session when the user signs out from the user menu.

#### Scenario: Sign out
- **WHEN** a signed-in user selects sign-out
- **THEN** the session is deleted and the user is redirected to the start page as a guest

### Requirement: Existing accounts survive the migration
After the migration, every existing user SHALL keep their user ID, owned data, admin and disabled flags, Authentik link and registered passkeys. Existing sessions SHALL be invalidated.

#### Scenario: Authentik user after migration
- **WHEN** a user who signed in with Authentik before the migration signs in with Authentik after it
- **THEN** they are signed in as the same user with the same audios and playlists

#### Scenario: Passkey user after migration
- **WHEN** a user who registered a passkey before the migration signs in with that passkey after it
- **THEN** sign-in succeeds, and the passkey keeps its label, vendor, created date and last-used date

#### Scenario: Sessions after migration
- **WHEN** a user had an active session before the migration
- **THEN** they must sign in again
