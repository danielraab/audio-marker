# type-checking Specification

## Purpose

Static type checking of the codebase.

## Requirements

### Requirement: Type check with TypeScript 7
The project SHALL type check without errors with TypeScript 7 (`tsc --noEmit` and the type check of `next build`), and imports starting with `~/` SHALL resolve to files under `src/`.

#### Scenario: Type check passes
- **WHEN** `pnpm typecheck` runs with TypeScript 7
- **THEN** it exits with code 0 and reports no errors

#### Scenario: Path alias resolves
- **WHEN** a file imports `~/env` or another module through the `~/` alias
- **THEN** the type check resolves it to the matching file under `src/`

#### Scenario: Production build type check
- **WHEN** `pnpm build` runs
- **THEN** the Next.js type check step finishes without errors
