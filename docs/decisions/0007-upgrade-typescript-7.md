# 0007: Upgrade to TypeScript 7 without baseUrl

- **Status**: Accepted, implemented
- **Date**: 2026-12-04
- **Change**: `openspec/changes/upgrade-typescript-7`

## Context

Dependabot PR #43 bumped `typescript` from 5.9.3 to 7.0.2, the native (Go) rewrite of the compiler. The CI type check failed with `TS5102: Option 'baseUrl' has been removed`. `tsconfig.json` set `"baseUrl": "."` only for the path alias `"~/*": ["./src/*"]`. With TypeScript 7, `next build` still type checks the project, and no project code uses the `typescript` package API.

## Decision

- Upgrade to `typescript` 7.
- Remove `baseUrl` from `tsconfig.json` and keep `paths` unchanged; `paths` entries resolve relative to `tsconfig.json` when `baseUrl` is not set.

## Alternatives considered

- **`"paths": {"*": ["./*"]}`** (the replacement the compiler suggests): also allows bare imports from the project root such as `src/env`. Rejected: the code does not use them, and the catch-all would let new ones creep in.
- **Stay on TypeScript 5.9 (or 6)**: keeps the JS-based `tsserver` for editors and language service plugins. Rejected: TypeScript 7 is the line that gets further releases, and the cost is limited to editor setup.

## Consequences

- The fix is pushed to Dependabot PR #43, so Dependabot no longer rebases that PR on its own.
- TypeScript 7 ships no `tsserver`. Editors need a TypeScript 7 language server (e.g. the TypeScript Native Preview extension in VS Code) to use the project's version; otherwise they fall back to their bundled TypeScript. CI and `make check` always use the project's `tsc`.
- TypeScript 7 does not load language service plugins, so the `next` plugin in `tsconfig.json` has no effect with it; the entry stays for editors on older TypeScript versions.
