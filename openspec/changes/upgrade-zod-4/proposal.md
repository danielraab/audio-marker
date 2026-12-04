## Why

Dependabot PR #44 bumps `zod` from 3.25.76 to 4.6.7 and fails the CI type check. In zod 4, `.default()` on a transformed schema takes the output value and skips the transform, so the string defaults of the three boolean env flags in `src/env.js` no longer type check. Staying on zod 3 would leave us without further fixes, and `@trpc/server` 11 already expects zod 4.

## What Changes

- Bump `zod` to `^4.6.7`. Done in Dependabot PR #44.
- `src/env.js`: the defaults of `AUTH_PASSKEY_DISABLED`, `MAIL_REGISTRATION_ENABLED` and `REQUIRE_AUTH_FOR_PUBLIC_CONTENT` become the boolean output values (`false`, `true`, `false`) instead of the strings `"false"`, `"true"`, `"false"`. The parsed values do not change.
- Add `src/env.test.ts` for the defaults and parsing of the boolean env flags.
- Add decision record `docs/decisions/0006-upgrade-zod-4.md` and a changelog entry.

## Capabilities

### New Capabilities
- `env-config`: the server env flags `AUTH_PASSKEY_DISABLED`, `MAIL_REGISTRATION_ENABLED` and `REQUIRE_AUTH_FOR_PUBLIC_CONTENT` are parsed to booleans with fixed defaults.

### Modified Capabilities
<!-- None -->

## Impact

- **Dependencies**: `zod` 3 → 4. `@t3-oss/env-nextjs` (`^3.24.0 || ^4.0.0`) and `@trpc/server` (`^4.2.1`) support zod 4.
- **Code**: `src/env.js`. tRPC input schemas only use basic schemas (`string`, `object`, `number`, `boolean`, `array`, `enum` with `min`, `max`, `default`, `optional`) and need no change.
- **Users and operators**: no visible change; env variables and their meaning stay the same.
