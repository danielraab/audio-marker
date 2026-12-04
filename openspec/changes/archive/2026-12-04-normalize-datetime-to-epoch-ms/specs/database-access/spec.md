## ADDED Requirements

### Requirement: DateTime values use one storage format
Every `DateTime` column SHALL hold epoch milliseconds (SQLite `integer`) after all migrations have run. Text values written by earlier SQL migrations SHALL be converted to the same instant in epoch milliseconds. Text that SQLite cannot parse as a date SHALL be left unchanged rather than lost.

#### Scenario: Users migrated from an older release
- **WHEN** a database from v0.7.0 is migrated to the current schema
- **THEN** `User.createdAt` and `User.updatedAt` of every existing user are integers

#### Scenario: Ordering by creation date
- **WHEN** a user migrated from an older release and a user created afterwards are listed ordered by `createdAt`
- **THEN** the migrated user comes first

#### Scenario: Text in any supported format
- **WHEN** a `DateTime` column holds `2026-12-04 08:59:21`, `2026-12-04 08:59:21.123`, `2026-12-04T08:59:21.123Z` or `2026-12-04T10:59:21.123+02:00`
- **THEN** the migration stores the epoch milliseconds of that UTC instant

#### Scenario: Unparseable text
- **WHEN** a `DateTime` column holds text that is not a date
- **THEN** the value is left unchanged and the migration succeeds

#### Scenario: Already normalized data
- **WHEN** the migration runs on a database whose `DateTime` values are all integers
- **THEN** no value changes
