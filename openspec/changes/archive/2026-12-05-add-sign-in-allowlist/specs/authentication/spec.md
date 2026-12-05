## ADDED Requirements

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
