# 0002: Migrate the UI from HeroUI v2 to HeroUI v3

- **Status**: Proposed
- **Date**: 2026-12-03
- **Change**: `openspec/changes/migrate-to-heroui-v3`

## Context

The UI is built on HeroUI v2. It is installed as `@heroui/react` 2.8 plus 17 separate `@heroui/*` 2.x component packages, with `framer-motion` as peer dependency, and themed through the v2 Tailwind plugin (`hero.ts`).

- HeroUI v3 is a complete rewrite: compound components, React Aria Components, CSS-only animations and styles shipped as plain CSS for Tailwind v4. New development happens in v3; v2 only receives maintenance fixes.
- Dependabot PR #28 bumps `@heroui/react` to 3.2.2 and fails typecheck with 157 errors in 29 files. Removed components (`CardBody`, `ModalContent`, `Navbar`, `useDisclosure`, `HeroUIProvider`, the `heroui()` plugin) and changed props (`color`, `variant`, `label`, `startContent`, `isLoading`) mean every HeroUI usage has to change.
- The app already runs on React 19 and Tailwind v4, which are the v3 peer dependencies.

## Decision

Migrate all HeroUI usage to v3 in one change, with one commit per feature area:

- Depend only on `@heroui/react` 3.x; remove the separate v2 packages and `framer-motion`.
- Load styles with `@import "@heroui/styles"` in `globals.css`; delete `hero.ts`, the unused `tailwind.config.js` and `HeroUIProvider`.
- Use v3 components directly. Add app components only for the two compositions that repeat: a text field (`TextField` + `Label` + `Input`/`TextArea` + `FieldError`) and a select field.
- Replace the v2 `Navbar` with a semantic `<header>`/`<nav>` built with Tailwind.
- Use the v3 default theme. If the result does not look right, theme variables are adjusted in a follow-up change.

## Alternatives considered

- **Stay on v2 and ignore HeroUI major updates**: no work now. Rejected as the long-term answer: v2 only gets maintenance fixes, and the gap to v3 grows with every release.
- **Run v2 and v3 side by side and migrate gradually**: rejected. Both versions publish `@heroui/react`, so one would need an npm alias, and both inject global theme CSS that conflicts. Two design systems at once cost more than one focused migration.
- **A wrapper layer that copies the v2 API on top of v3**: smaller diff in feature code. Rejected: it hides the new API, keeps v2 concepts alive and has to follow every v3 release.
- **Switch to another library (for example shadcn/ui or plain React Aria Components)**: rejected. It is just as large a rewrite, and v3 already is React Aria Components with a ready-made theme.

## Consequences

- Positive: one maintained UI dependency instead of 18 packages plus `framer-motion`; accessible components on React Aria; no Tailwind plugin or provider to maintain; future HeroUI updates arrive as regular minor/patch PRs.
- Negative: large one-time UI diff across 53 component files. The look changes with the v3 default theme.
- Risk: behavior regressions that typecheck cannot catch (dialogs, menus, select keys). Mitigated by one commit per area, a browser check per area, and tests for the field components and the delete confirmation dialog.
- Dependabot PR #28 is closed as superseded once the migration is merged.

## References

- [HeroUI v3 release notes](https://heroui.com/docs/react/releases/v3-0-0)
- [HeroUI v3 quick start](https://heroui.com/docs/react/getting-started/quick-start)
- Dependabot PR #28
