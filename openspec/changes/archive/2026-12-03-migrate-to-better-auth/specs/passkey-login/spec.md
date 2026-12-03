## MODIFIED Requirements

### Requirement: No account creation via passkey
The system SHALL NOT create new user accounts through passkeys. Passkey registration SHALL require an existing signed-in session, and passkey sign-in with an unknown passkey SHALL NOT create a user.

#### Scenario: Registration without session rejected
- **WHEN** a request to register a passkey is sent without a valid session
- **THEN** the request is rejected and no user, account or passkey is created

#### Scenario: Unknown passkey does not create a user
- **WHEN** a visitor authenticates with a passkey that is not registered in the system
- **THEN** sign-in fails and no user is created
