# ui-component-library Specification

## Purpose

The UI component library the application is built on (HeroUI v3), how its theme is loaded, and the behavior and accessibility every interactive component must keep.

## Requirements

### Requirement: Single UI component library
The application SHALL build its interactive UI on HeroUI v3, installed as the single package `@heroui/react` at major version 3. No HeroUI v2 package (`@heroui/react` 2.x or any separate `@heroui/<component>` 2.x package) and no `framer-motion` SHALL remain in `package.json` or be imported in `src/`.

#### Scenario: Dependency manifest
- **WHEN** `package.json` is inspected
- **THEN** `@heroui/react` is listed with a `^3` range and no other `@heroui/*` package or `framer-motion` is listed as a direct dependency

#### Scenario: Source imports
- **WHEN** the source under `src/` is searched for HeroUI imports
- **THEN** every import comes from `@heroui/react` and none from a separate `@heroui/<component>` package

### Requirement: Theme setup through CSS
The application SHALL load HeroUI styles through the Tailwind v4 CSS entry (`src/styles/globals.css`) by importing the HeroUI v3 stylesheet, without a HeroUI Tailwind plugin, without a `@source` scan of `node_modules/@heroui`, and without a React provider component for HeroUI.

#### Scenario: Styles applied
- **WHEN** any page that uses HeroUI components is rendered in the browser
- **THEN** the components are styled by the HeroUI v3 theme and no unstyled HeroUI component is visible

#### Scenario: No legacy setup files
- **WHEN** the repository root is inspected
- **THEN** neither `hero.ts` nor a Tailwind v3 `tailwind.config.js` exists

### Requirement: Behavior preserved across the library migration
Every user-facing flow SHALL keep the behavior it had before the migration: the same pages, form fields, validation messages, dialogs, menus, selection options, actions, loading indicators and translated texts. Only the visual style may change.

#### Scenario: Forms
- **WHEN** a user fills in and submits a form (sign-in, audio upload or edit, playlist edit, marker edit, profile, settings)
- **THEN** the same fields with the same labels are shown, invalid input shows the same error message next to the field, and a valid submit performs the same action as before

#### Scenario: Confirmation and edit dialogs
- **WHEN** a user opens a dialog (for example delete confirmation or marker edit) and confirms or cancels it
- **THEN** confirming performs the action and closes the dialog, cancelling, pressing Escape or clicking the backdrop closes it without performing the action

#### Scenario: Menus and selection
- **WHEN** a user opens the user menu, an item action menu or a select field (for example the statistics period)
- **THEN** the same options are listed, and choosing one triggers the same navigation, action or value change as before

#### Scenario: Loading state
- **WHEN** an action that showed a loading button or spinner before the migration is in progress
- **THEN** a loading indicator is shown and the triggering button cannot be pressed again until the action finishes

### Requirement: Accessible interactive components
Interactive components SHALL stay operable by keyboard and expose accessible names: every form field has a programmatically associated label, every icon-only button has an accessible name, and dialogs trap focus while open and return it to the trigger when closed.

#### Scenario: Labelled form fields
- **WHEN** a form field is rendered
- **THEN** it is associated with a visible label or, if it has no visible label, with an `aria-label`

#### Scenario: Icon-only buttons
- **WHEN** a button shows only an icon
- **THEN** it has an `aria-label` describing its action in the current language

#### Scenario: Dialog focus handling
- **WHEN** a dialog opens and is then closed with the keyboard
- **THEN** focus moves into the dialog on open, cannot leave it with Tab while open, and returns to the element that opened it after closing

### Requirement: Site header without a library navbar
The global site header SHALL be built from semantic HTML (`<header>` with a `<nav>` landmark) and Tailwind utilities, showing the logo and title linking to the home page on the left and the user menu on the right, with a bottom border.

#### Scenario: Header content
- **WHEN** any page is rendered
- **THEN** a header landmark is shown with the logo and application title linking to `/` and the user menu
