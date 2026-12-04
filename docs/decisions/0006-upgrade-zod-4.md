# 0006: Upgrade to zod 4 with boolean env defaults

- **Status**: Accepted, implemented
- **Date**: 2026-12-04
- **Change**: `openspec/changes/upgrade-zod-4`

## Context

Dependabot PR #44 bumped `zod` from 3.25.76 to 4.6.7. The CI type check failed in `src/env.js`: three boolean env flags are defined as `z.string().transform(...).default("false")`. In zod 4, `.default()` takes the output value of the schema and returns it without running the transform, so a string default no longer fits. The rest of the app uses only basic zod schemas, and `@t3-oss/env-nextjs` and `@trpc/server` support zod 4.

## Decision

- Upgrade to `zod` 4.
- Give `AUTH_PASSKEY_DISABLED`, `MAIL_REGISTRATION_ENABLED` and `REQUIRE_AUTH_FOR_PUBLIC_CONTENT` the boolean values the old string defaults produced (`false`, `true`, `false`).
- Keep the deprecated method forms (`z.string().email()`, `z.string().url()`, `ZodError.flatten()`); they still work in zod 4.

## Alternatives considered

- **`.prefault("false")`**: keeps the zod 3 behavior of passing the default through the transform. Rejected: less obvious than writing the effective value.
- **`z.stringbool()`**: stricter, but rejects unknown values such as `yes`, so existing deployments could fail at startup. Rejected for an upgrade.
- **Stay on zod 3**: no code change, but no further fixes, and `@trpc/server` 11 already expects zod 4. Rejected.

## Consequences

- The fix is pushed to Dependabot PR #44, so Dependabot no longer rebases that PR on its own.
- `src/env.test.ts` covers the defaults and parsing of the boolean flags.
- Moving to the zod 4 top-level forms (`z.email()`, `z.url()`, `z.flattenError()`) is an optional follow-up before zod removes the deprecated forms.
