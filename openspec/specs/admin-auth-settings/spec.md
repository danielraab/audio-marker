# admin-auth-settings Specification

## Purpose

Read-only display of the env-configured authentication settings (email registration, sign-in allowlist) on the admin settings page.

## Requirements

### Requirement: Auth settings on the admin settings page
The admin settings page SHALL show the email registration status and the sign-in allowlist read-only, together with the env variable that configures each. The allowlist SHALL show every entry, and a status of "All allowed" when the allowlist is `*` and "Restricted" otherwise. Only admins SHALL be able to read these settings.

#### Scenario: Default allowlist
- **WHEN** an admin opens the system settings and `AUTH_EMAIL_ALLOWLIST` is not set
- **THEN** the allowlist shows the status "All allowed"

#### Scenario: Restricted allowlist
- **WHEN** an admin opens the system settings and the allowlist is `daniel@draab.at,*@draab.at`
- **THEN** the allowlist shows the status "Restricted" and both entries

#### Scenario: Non-admin request
- **WHEN** a signed-in user who is not an admin calls the auth settings query
- **THEN** the request is rejected and no settings are returned

#### Scenario: Localized texts
- **WHEN** an admin with German as language opens the system settings
- **THEN** the allowlist title, description, status and env hint are shown in German
