# localization Specification

## Purpose

Choosing the locale a request is rendered in and validating the configured default locale.

## Requirements

### Requirement: Request locale resolution
The app SHALL render each request in the locale from the `locale` cookie if it is a supported locale (`en`, `de`). Otherwise it SHALL use the configured `DEFAULT_LOCALE`, and if that is not set, English.

#### Scenario: First visit without configuration
- **WHEN** `DEFAULT_LOCALE` is not set and a visitor without a `locale` cookie opens any page
- **THEN** the page renders in English

#### Scenario: Configured default
- **WHEN** `DEFAULT_LOCALE` is `de` and a visitor has no `locale` cookie
- **THEN** the page renders in German

#### Scenario: Cookie wins
- **WHEN** `DEFAULT_LOCALE` is `de` and the visitor's `locale` cookie is `en`
- **THEN** the page renders in English

#### Scenario: Unsupported cookie value
- **WHEN** the visitor's `locale` cookie is `fr`
- **THEN** the page renders in the configured default locale

### Requirement: Invalid default locale is rejected at startup
The app SHALL refuse to start when `DEFAULT_LOCALE` is set to a locale it does not support.

#### Scenario: Unsupported DEFAULT_LOCALE
- **WHEN** the app starts with `DEFAULT_LOCALE=fr`
- **THEN** env validation fails with an error naming `DEFAULT_LOCALE`
