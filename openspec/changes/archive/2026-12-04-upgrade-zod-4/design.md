## Context

Env variables are validated with `@t3-oss/env-nextjs` and zod schemas in `src/env.js`. Three flags read a string and transform it to a boolean, with a string default: `z.string().transform(...).default("false")`. In zod 3 the default was applied before the transform; in zod 4 `.default()` takes the output type and returns it without running the transform, so the string default fails the type check (Dependabot PR #44).

## Goals / Non-Goals

**Goals:**
- Run on zod 4 with exactly the same parsed env values as on zod 3.

**Non-Goals:**
- Moving deprecated zod 3 method forms (`z.string().email()`, `z.string().url()`, `ZodError.flatten()`) to the zod 4 top-level forms (`z.email()`, `z.url()`, `z.flattenError()`). They still work in zod 4 and can move in a separate cleanup.
- Changing which values count as `true` or `false` for the flags.

## Decisions

- **Use the boolean output as default (`.default(false)` / `.default(true)`).** The default equals what the transform returns for the old string default (`"false" === "true"` → `false`, `"true" !== "false"` → `true`), so behavior is the same. Alternative: `.prefault("false")`, which keeps the zod 3 semantics of running the default through the transform. Rejected: it needs readers to know a zod 4-only method and still hides the effective value behind the transform.
- **Keep the `.string().transform()` pattern** instead of `z.stringbool()`. `z.stringbool()` rejects values other than its true/false lists, so e.g. `AUTH_PASSKEY_DISABLED=yes` would stop the app at startup instead of being treated as `false`. That would change behavior for existing deployments.

## Risks / Trade-offs

- [zod 4 checks `.url()` and `.email()` differently] → `DATABASE_URL` values in use (`file:./data/db.sqlite`, `postgresql://…` in CI) and `AUTH_URL` still parse; the new env test validates a `file:` URL, and CI and e2e tests run the app with the upgraded zod.
- [tRPC validation error shape changes (`error.cause.flatten()`)] → `flatten()` still exists in zod 4 with the same `formErrors` / `fieldErrors` shape; the client does not read `zodError` fields.

## Migration Plan

Merge PR #44. Rollback: revert the commits to return to zod 3.25.76.
