## Context

The UI is built on HeroUI v2. `package.json` lists `@heroui/react` 2.8 and 17 separate component packages. Code imports from both: 29 files use `@heroui/react` and 25 use the separate packages. That is 54 files and about 40 component types. Styling runs through Tailwind v4 (`@tailwindcss/postcss`). `src/styles/globals.css` loads the v2 theme plugin through `hero.ts` and scans `node_modules/@heroui/theme` with `@source`. `tailwind.config.js` is a Tailwind v3 leftover that the v4 setup does not load. `HeroUIProvider` wraps the app in `src/app/_components/Providers.tsx`.

HeroUI v3 (`@heroui/react` 3.2.2, checked against the published package):
- Compound components: `Card.Header`/`Card.Content`/`Card.Footer`, and `Modal.Backdrop` > `Modal.Container` > `Modal.Dialog` > `Modal.Header`/`Body`/`Footer`. `Select` has `.Trigger`, `.Value` and `.Popover`, and its items are rendered by `ListBox`.
- Built on React Aria Components: `onPress`, `isDisabled` and `isPending`, with React Aria `Key` based selection.
- Styles come from `@heroui/styles` as plain CSS, which imports `tailwindcss` and `tw-animate-css`. There is no Tailwind plugin and no provider.
- Dark mode is set by the `.dark` class or `data-theme="dark"`, the same class approach `globals.css` uses today.
- Removed: `Navbar`, `useDisclosure`, `HeroUIProvider`, the `heroui()` plugin, and the `color`/`startContent`/`label` props on most components. Renamed: `Textarea` → `TextArea`, `Progress` → `ProgressBar`/`Meter`. Replaced: `useDisclosure` → `useOverlayState`.

No current test renders a HeroUI component. The test stack (Vitest, jsdom, Testing Library) is already installed.

## Goals / Non-Goals

**Goals:**
- One UI dependency: `@heroui/react` 3.x. No v2 package and no `framer-motion`.
- Same behavior, texts and accessibility on every page (see spec `ui-component-library`).
- A clean v3 setup that follows the official installation, with no compatibility shims.
- Typecheck, lint and tests green, and Dependabot PR #28 closed as superseded.

**Non-Goals:**
- Redesigning pages or changing layouts beyond what the v3 components require.
- Adding a dark-mode toggle or custom theme. The v3 default theme is used, and the app stays light by default as it is today.
- Adopting new v3 components (Toast, Drawer and so on) where v2 had no counterpart in use.
- Changing translations, routes, tRPC procedures or data.

## Decisions

### 1. Migrate everything in one change, area by area

All 54 files move to v3 on one branch, with one commit per feature area (setup, global/layout, dashboard, audio, playlist, settings, profile/signin).

- *Alternative: run v2 and v3 side by side and migrate gradually.* Rejected. Both versions publish `@heroui/react`, so the v3 package would need an npm alias. Both themes would also inject global CSS variables and base styles, which conflict. A long period with two design systems costs more than one focused migration.

### 2. Use v3 components directly; add app wrappers only for repeated compositions

Most usages map one-to-one (Button, Chip, Spinner, Card, Switch, Avatar, Link, Tabs, Pagination, Slider, Table, Popover, Dropdown) and use v3 directly, with no wrapper layer around HeroUI.

Two compositions repeat often enough to wrap. Each wrapper goes in `src/app/_components/ui/` with a test:
- **Text field** (`TextField` + `Label` + `Input`/`TextArea` + `Description` + `FieldError`). It replaces about 19 v2 `Input`/`Textarea` usages with `label`/`errorMessage`/`isInvalid` props, so labels and errors are wired up the same way everywhere.
- **Select field** (`Select` + `Label` + `Select.Trigger`/`Value`/`Popover` + `ListBox`). It is used in four places, all period selects in the statistics views (`AudioStatisticsView`, `PlaylistStatisticsView`, `ListenTrendsCard`, `InactiveAudiosCard`). Their `onChange` handlers read `e.target.value` and move to `onSelectionChange(key)`.

- *Alternative: a full wrapper layer that copies the v2 API on top of v3.* Rejected. It hides the new API, keeps v2 concepts alive and has to follow every v3 release. That is YAGNI and goes against the purpose of upgrading.
- *Alternative: no wrappers at all.* Rejected for these two compositions. Writing the five-part field composition by hand 19 times invites missing labels or error wiring, which the accessibility requirement forbids.

### 3. Map v2 props to v3 in fixed rules

| v2 | v3 |
|---|---|
| `Button color="primary"` (solid) | `variant="primary"` |
| `Button color="default"`/`variant="flat"`/`"bordered"` | `variant="secondary"` or `"outline"` |
| `Button variant="light"` | `variant="ghost"` |
| `Button color="danger"` (solid / flat or light) | `variant="danger"` / `"danger-soft"` |
| `Button isLoading` | `isPending`, with a `Spinner` child while pending |
| `startContent`/`endContent` | icon as child, before or after the label |
| `Chip color="primary"\|"secondary"` | `color="accent"`; `success`/`warning`/`danger`/`default` keep their names |
| `Chip variant="flat"` | `variant="soft"` |
| `Card shadow=…` | dropped; v3 `Card` `variant` if a distinct look is needed |
| `CardBody` | `Card.Content` |
| `ModalContent` render prop `(onClose) => …` | `Modal.Backdrop` > `Modal.Container` > `Modal.Dialog`, closed via `Modal.CloseTrigger`/`slot="close"` or the `useOverlayState` state |
| `useDisclosure()` `{isOpen,onOpen,onClose}` | `useOverlayState()` `{isOpen,open,close}`; state passed to `Modal` |
| `Select … onChange(e)` + `SelectItem` | select field wrapper; `onSelectionChange(key)` + `ListBox.Item id=…` |
| `DropdownMenu`/`DropdownItem key=… onPress` | `Dropdown.Popover` > `Dropdown.Menu onAction(key)` > `Dropdown.Item id=…` |
| `Progress` (determinate) | `ProgressBar` |
| `Tab key title` | `Tabs.List`/`Tabs.Tab id` + `Tabs.Panel id` |

The task list applies these rules. Anything that does not fit them is decided while implementing, with the `frontend-design` skill, and noted in the PR.

### 4. CSS setup follows the official v3 installation

`globals.css` becomes `@import "tailwindcss";` followed by `@import "@heroui/styles";`. It keeps the `@theme` font block and the `dark` custom variant, and loses `@plugin "../../hero.ts"` and the `@source` line. `hero.ts` and `tailwind.config.js` are deleted. `Providers.tsx` loses `HeroUIProvider`. If nothing else is left in it, the component is removed and `layout.tsx` renders its children directly.

### 5. Replace Navbar with a semantic header

v3 has no `Navbar`. `Navbar.tsx` renders `<header className="border-b …"><nav className="mx-auto flex max-w-… items-center justify-between …">` with the existing logo link and `UserMenu`. That is about 10 lines of Tailwind, not a new dependency, and it keeps the `nav` landmark that `HeroNavbar` rendered, adding a `header` landmark around it.

### 6. Test strategy

- Unit tests (Vitest + Testing Library) for the two wrappers: label association, error display, `onSelectionChange`.
- One test for a migrated modal flow (delete confirmation in `AudioListItem`): open, cancel, confirm, focus return.
- Manual checks in the running app for each area in the task list (`pnpm dev`), covering forms, dialogs, menus and loading states, in both locales.

## Risks / Trade-offs

- [Visual change from the v3 default theme] → Accepted: there is no pixel-parity goal. Each area is checked in the browser with the `frontend-design` skill, and spacing or variants are adjusted where readability or hierarchy suffers.
- [Behavior regressions in a large UI diff that typecheck cannot catch, such as a modal that no longer closes or a select that sends the wrong key] → One commit per area, a manual check per area against the spec scenarios, and tests for the wrappers and one modal flow.
- [React Aria `onPress` versus native `onClick` semantics, and `Key` types (`string | number`)] → Normalize keys at the wrapper boundary (`String(key)`). Keep `onPress` on Buttons, which v2 already used.
- [`@heroui/styles` imports `tailwindcss` itself, so the CSS could load twice] → Follow the official order (`tailwindcss`, then `@heroui/styles`). Check the built CSS size and that utilities still apply once.
- [SSR/hydration with React Aria in Next.js 16 App Router] → v3 components are client components. Files that use them already have `"use client"`, and any server component that imports HeroUI directly is moved behind a client boundary.
- [v3 is young (3.0 to 3.2 within months) and the API may still shift] → Pin to `^3.2.2`. Dependabot keeps minor and patch updates grouped.

## Migration Plan

1. Branch `feat/migrate-to-heroui-v3`. Swap dependencies and the CSS/provider setup.
2. Add the two field wrappers with tests.
3. Migrate areas in order: global/layout → dashboard → audio → playlist → settings → profile/signin/legal. Typecheck after each area.
4. `make test-ci` green, then a manual pass through every area in the browser.
5. Decision record `0002`, CHANGELOG entry, PR. Close Dependabot PR #28 as superseded.

Rollback: revert the merge commit. There are no data or API changes, so a rollback only affects the frontend.

## Open Questions

None. The theme question is settled: the v3 default theme is used, and if the result does not look right after the visual review, theme variables are adjusted in a follow-up change (see decision record `docs/decisions/0002-migrate-to-heroui-v3.md`).
