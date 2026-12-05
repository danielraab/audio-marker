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

### Requirement: Sign-in allowlist env var
The app SHALL read `AUTH_EMAIL_ALLOWLIST` as a comma-separated list of entries. Each entry SHALL be trimmed and lower-cased. An entry SHALL be either `*` alone, or a non-empty local part and a non-empty domain separated by exactly one `@`, made of characters allowed in email addresses plus `*` as wildcard. When the variable is unset, the allowlist SHALL be `*`. The app SHALL NOT start when the value is empty or blank, contains an empty entry, or contains an invalid entry: the server SHALL write an error naming `AUTH_EMAIL_ALLOWLIST` and exit with a non-zero code, also when env validation is skipped.

#### Scenario: Not set
- **WHEN** `AUTH_EMAIL_ALLOWLIST` is not set
- **THEN** the app starts and the allowlist is `*`

#### Scenario: Valid list
- **WHEN** `AUTH_EMAIL_ALLOWLIST=" Daniel@Draab.at , *@draab.at,tester*@draab.at"`
- **THEN** the app starts and the allowlist is `daniel@draab.at`, `*@draab.at`, `tester*@draab.at`

#### Scenario: Empty value
- **WHEN** `AUTH_EMAIL_ALLOWLIST=""` or `AUTH_EMAIL_ALLOWLIST="  "`
- **THEN** the app does not start and reports `AUTH_EMAIL_ALLOWLIST` as invalid

#### Scenario: Empty entry
- **WHEN** `AUTH_EMAIL_ALLOWLIST="a@draab.at,,*@draab.at"` or `AUTH_EMAIL_ALLOWLIST="a@draab.at,"`
- **THEN** the app does not start and reports `AUTH_EMAIL_ALLOWLIST` as invalid

#### Scenario: Invalid entry
- **WHEN** an entry has no `@`, more than one `@`, an empty local part or domain, or a character not allowed in email addresses (e.g. `draab.at`, `a@b@c.at`, `@draab.at`, `a b@draab.at`)
- **THEN** the app does not start and reports `AUTH_EMAIL_ALLOWLIST` as invalid

#### Scenario: Server start with an invalid allowlist
- **WHEN** the server starts (`next start`, `next dev` or the standalone `node server.js`) and `AUTH_EMAIL_ALLOWLIST` is invalid
- **THEN** it writes an error naming the problem to stderr and exits with a non-zero code before serving requests

#### Scenario: Env validation skipped
- **WHEN** the server starts with `SKIP_ENV_VALIDATION` and `AUTH_EMAIL_ALLOWLIST` is invalid
- **THEN** it still writes an error and exits, and any allowlist check that runs anyway throws instead of allowing the address
