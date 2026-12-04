## Why

The UI runs on HeroUI v2. It is installed as `@heroui/react` 2.8 plus 17 separate `@heroui/*` 2.x packages and depends on `framer-motion`. HeroUI v3 is a complete rewrite: compound components, React Aria Components, CSS-only animations and styles shipped as plain CSS for Tailwind v4. New work goes into v3, and v2 will only get maintenance fixes. Dependabot PR #28 bumps `@heroui/react` to 3.2.2 and fails typecheck with 157 errors in 29 files, so the upgrade has to be done as a planned migration, not merged as a version bump.

## What Changes

- **BREAKING (dependencies)**: replace `@heroui/react` 2.8 and the 17 separate v2 packages (`@heroui/avatar`, `button`, `card`, `chip`, `dropdown`, `input`, `link`, `modal`, `navbar`, `popover`, `select`, `spinner`, `switch`, `table`, `tabs`, `theme`, `use-disclosure`) with `@heroui/react` 3.x, which pulls in `@heroui/styles`. Remove `framer-motion`; it is only a HeroUI v2 peer dependency and is not imported by app code.
- Replace the HeroUI v2 Tailwind plugin setup (`hero.ts`, `@plugin`, `@source` into `node_modules/@heroui/theme`) with the v3 CSS import. Remove the leftover Tailwind v3 `tailwind.config.js`, which is not loaded by the Tailwind v4 PostCSS setup.
- Remove `HeroUIProvider`. v3 needs no provider, so `Providers` keeps only what the app still needs.
- Migrate every HeroUI usage in `src/` (54 files) to the v3 API:
  - Compound components: `Card.Header`/`Card.Content`, `Modal.*`, `Select.*`, `Dropdown.*`, `Tabs.*`, `Table.*`, `Popover.*`.
  - Renamed or replaced components: `Textarea` → `TextArea`, `Progress` → `ProgressBar`, `useDisclosure` → `useOverlayState`, `SelectItem` → `ListBox.Item`.
  - Form fields: `label`, `description`, `errorMessage` and `isInvalid` props become `TextField`/`Label`/`Description`/`FieldError` compositions.
  - Props: `startContent`/`endContent` become children. `color` + `variant` pairs (`light`, `flat`, `solid`, `bordered`) map to the v3 variants. `Card shadow` is dropped.
- Replace `Navbar`, which has no v3 equivalent, with a semantic `<header>`/`<nav>` built from Tailwind utilities and v3 primitives.
- Add a decision record `docs/decisions/0002-migrate-to-heroui-v3.md`.
- No functional change for users: every page, form, dialog and action keeps its current behavior, labels and translations. The visual look follows the v3 default theme.

## Capabilities

### New Capabilities

- `ui-component-library`: which UI library the app uses, how it is installed and themed, and the guarantee that interactive UI (forms, dialogs, menus, selection, loading and empty states) keeps its behavior and accessibility across library changes.

### Modified Capabilities

None. Existing specs (`authentication`, `passkey-login`, `passkey-management`, `user-profile`) keep their requirements; only the components that render them change.

## Impact

- **Code**: all 54 files in `src/` that import from `@heroui/*`, including `src/app/_components/Providers.tsx`, `src/app/_components/global/layout/navbar/*`, the playlist, audio, marker, statistics, settings, dashboard and profile components. `src/styles/globals.css`, `hero.ts`, `tailwind.config.js`.
- **Dependencies**: remove the 17 separate `@heroui/*` v2 packages and `framer-motion`; upgrade `@heroui/react` to 3.x (peer dependencies `react` ≥ 19 and `tailwindcss` ≥ 4 are already met). New transitive dependencies: `react-aria-components`, `tailwind-variants`.
- **Tests**: no existing tests render HeroUI components. The migration adds component tests for the migrated shared patterns (form field, confirm dialog, select).
- **Dependabot**: PR #28 is closed as superseded once the migration is merged.
- **Risk**: large UI diff with visual changes from the new default theme. Behavior is checked page by page in the running app.
