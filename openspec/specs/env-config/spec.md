# env-config Specification

## Purpose

Parsing the app's environment configuration.

## Requirements

### Requirement: Boolean env flags
The app SHALL parse the server env flags to booleans: `AUTH_PASSKEY_DISABLED` and `REQUIRE_AUTH_FOR_PUBLIC_CONTENT` are `true` only for the value `true`, and `MAIL_REGISTRATION_ENABLED` is `false` only for the value `false`. An unset or empty flag SHALL use its default: `AUTH_PASSKEY_DISABLED` `false`, `MAIL_REGISTRATION_ENABLED` `true`, `REQUIRE_AUTH_FOR_PUBLIC_CONTENT` `false`.

#### Scenario: Flags not set
- **WHEN** none of the three flags is set
- **THEN** passkeys are enabled, email registration is enabled, and public content needs no sign-in

#### Scenario: Flags set to their switch value
- **WHEN** `AUTH_PASSKEY_DISABLED=true`, `MAIL_REGISTRATION_ENABLED=false` and `REQUIRE_AUTH_FOR_PUBLIC_CONTENT=true`
- **THEN** passkeys are disabled, email registration is disabled, and public content needs sign-in

#### Scenario: Other values
- **WHEN** a flag is set to a value other than its switch value (e.g. `AUTH_PASSKEY_DISABLED=yes`)
- **THEN** the flag keeps its default and the app starts normally
