## Context

TypeScript 7 is the native (Go) rewrite of the compiler. It removes options that were deprecated in TypeScript 6, among them `baseUrl`. Our `tsconfig.json` set `"baseUrl": "."` only to support the `paths` alias `"~/*": ["./src/*"]`. Since TypeScript 4.1, `paths` entries resolve relative to the `tsconfig.json` that defines them when `baseUrl` is not set, so the option is no longer needed.

## Goals / Non-Goals

**Goals:**
- Type check and build with TypeScript 7 with the same module resolution as before.

**Non-Goals:**
- Adopting other TypeScript 7 options or stricter settings.
- Changing editor setup in the repo (e.g. adding `.vscode` settings).

## Decisions

- **Remove `baseUrl` and keep `paths` as is.** `./src/*` already starts with `./`, so it resolves from the `tsconfig.json` folder exactly as with `baseUrl: "."`. Alternative: the replacement the compiler suggests, `"paths": {"*": ["./*"]}`, which also allows bare imports from the project root (e.g. `import "src/env"`). Rejected: the code does not use such imports, and the catch-all mapping would let new ones creep in.
- **Keep the `next` plugin entry.** TypeScript 7 ignores it, but it still works for editors that run TypeScript 5/6, and Next.js expects it in `tsconfig.json`.

## Risks / Trade-offs

- [Editors fall back to their bundled TypeScript because TypeScript 7 has no `tsserver`] → Use a TypeScript 7 language server (TypeScript Native Preview extension in VS Code); CI and `make check` use the workspace `tsc`, so type errors are still caught.
- [Next.js or another tool needs the TypeScript JS API] → `next build` type checks with TypeScript 7 and passes; no project code imports `typescript`.
- [TypeScript 7 reports different errors than 5.9] → `pnpm typecheck` passes without any source change.

## Migration Plan

Merge PR #43. Rollback: revert the commits to return to TypeScript 5.9.3 (and restore `baseUrl`, which 5.9 still accepts but no longer needs).
