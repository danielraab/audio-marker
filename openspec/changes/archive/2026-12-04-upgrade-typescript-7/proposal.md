## Why

Dependabot PR #43 bumps `typescript` from 5.9.3 to 7.0.2 (the native Go compiler) and fails the CI type check: TypeScript 7 removed the `baseUrl` compiler option, so `tsc` stops with `TS5102: Option 'baseUrl' has been removed`. Because the Test job fails, CI also skips the E2E and Build jobs.

## What Changes

- Bump `typescript` to `^7.0.2`. Done in Dependabot PR #43.
- `tsconfig.json`: remove `"baseUrl": "."`. The `~/*` → `./src/*` path alias keeps working because `paths` entries resolve relative to `tsconfig.json`.
- Add decision record `docs/decisions/0007-upgrade-typescript-7.md` and a changelog entry.

## Capabilities

### New Capabilities
- `type-checking`: the project type checks with TypeScript 7, and `~/` imports resolve to `src/`.

### Modified Capabilities
<!-- None -->

## Impact

- **Dependencies**: `typescript` 5.9 → 7.0 (dev only). No package declares a peer range that excludes 7. No project code imports the `typescript` package API.
- **Code**: `tsconfig.json` only. No runtime code changes.
- **Build**: `next build` runs its type check with TypeScript 7 and passes.
- **Developers**: TypeScript 7 does not ship `tsserver`, so editors need a TypeScript 7 language server (e.g. the TypeScript Native Preview extension in VS Code) to use the workspace version. Language service plugins such as the `next` plugin in `tsconfig.json` are not loaded by TypeScript 7.
- **Users and operators**: no change.
