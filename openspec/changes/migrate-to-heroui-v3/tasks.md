## 1. Dependencies and setup

- [ ] 1.1 Create branch `feat/migrate-to-heroui-v3` from `master`
- [ ] 1.2 Remove the 17 separate `@heroui/*` v2 packages and `framer-motion`, upgrade `@heroui/react` to `^3.2.2` (`pnpm remove …` / `pnpm add …`), and check that `pnpm install` reports no unmet peer dependencies
- [ ] 1.3 Update `src/styles/globals.css`: add `@import "@heroui/styles";` after `@import "tailwindcss";` and remove the `@plugin "../../hero.ts"` and `@source …/@heroui/theme…` lines
- [ ] 1.4 Delete `hero.ts` and the unused Tailwind v3 `tailwind.config.js`
- [ ] 1.5 Remove `HeroUIProvider` from `src/app/_components/Providers.tsx`; if the component is then empty, delete it and update `src/app/layout.tsx`
- [ ] 1.6 `src/app/signin/verify-request/page.tsx` is a server component that imports `Card`: check that v3 `Card` renders there, otherwise move the card markup into a client component

## 2. Shared field components

- [ ] 2.1 Use the `frontend-design` skill to settle the field layout (label, description, error spacing) for the v3 default theme
- [ ] 2.2 Add `src/app/_components/ui/TextInputField.tsx` (`TextField` + `Label` + `Input`/`TextArea` + `Description` + `FieldError`) with props for label, description, error message, invalid state, multiline and required
- [ ] 2.3 Add `src/app/_components/ui/SelectField.tsx` (`Select` + `Label` + `Select.Trigger`/`Value`/`Popover` + `ListBox`) with `onSelectionChange` that returns string keys
- [ ] 2.4 Add Vitest + Testing Library tests for both: label is associated with the control, error text is shown and linked when invalid, and selecting an option calls the handler with the right key

## 3. Global layout

- [ ] 3.1 Rewrite `global/layout/navbar/Navbar.tsx` as a semantic `<header>`/`<nav>` with Tailwind (logo and title link left, user menu right, bottom border)
- [ ] 3.2 Migrate `global/layout/navbar/User.tsx` (Avatar, Dropdown → `Dropdown.Trigger`/`Popover`/`Menu`/`Item`, `onAction`)
- [ ] 3.3 Migrate `global/layout/PageHeader.tsx`, `global/layout/Footer.tsx`, `global/LoadingOverlay.tsx` and `global/CookieConsent.tsx`
- [ ] 3.4 Migrate `global/UnsavedChangesModal.tsx` to `Modal.Backdrop`/`Container`/`Dialog` with controlled state
- [ ] 3.5 Run `make typecheck` for the migrated files and check header, user menu, cookie banner and unsaved-changes dialog in the browser

## 4. Dashboard

- [ ] 4.1 Migrate `dashboard/audio/AudioListItem.tsx` and `dashboard/playlist/PlaylistListItem.tsx` (`Card.Content`, `useOverlayState`, delete confirmation modal, Chip colors)
- [ ] 4.2 Migrate `dashboard/audio/AudioActionsDropdown.tsx` (also `useDisclosure` → `useOverlayState`) and `dashboard/playlist/PlaylistActionsDropdown.tsx` (`Dropdown.Menu onAction`)
- [ ] 4.3 Migrate `dashboard/audio/AddToPlaylistModal.tsx`
- [ ] 4.4 Migrate `dashboard/audio/CreateAudioForm.tsx` and `dashboard/playlist/CreatePlaylistForm.tsx` to `TextInputField`; keep validation messages, the `isPending` loading state and the upload progress (`Progress` → `ProgressBar`)
- [ ] 4.5 Migrate `dashboard/audio/AudioFilesListClient.tsx` and `dashboard/playlist/PlaylistsListClient.tsx` (search `Input` with `aria-label`, Pagination)
- [ ] 4.6 Add a test for the delete confirmation flow in `AudioListItem` (open, cancel without delete, confirm calls the mutation, focus returns to the trigger)
- [ ] 4.7 Check the dashboard in the browser: lists, pagination, action menus, create forms, add-to-playlist and delete dialogs

## 5. Audio

- [ ] 5.1 Migrate `audio/AudioPlayer.tsx` and `audio/VolumeControl.tsx` (Slider, Chip, icon-only Buttons with `aria-label`)
- [ ] 5.2 Migrate `audio/marker/AddMarker.tsx` and `audio/marker/MarkerList.tsx`
- [ ] 5.3 Migrate `audio/edit/EditAudioForm.tsx` and `audio/edit/StoredMarkerManager.tsx` to `TextInputField`/`Switch`
- [ ] 5.4 Migrate `audio/listen/AutoplayCountdownModal.tsx` (Modal, `Progress` → `ProgressBar`), `audio/listen/BrowserMarkerManager.tsx`, `audio/listen/PlaylistNavigation.tsx` and `audio/listen/StoredMarkers.tsx`
- [ ] 5.5 Migrate `audio/statistics/AudioStatisticsView.tsx` (period select → `SelectField`)
- [ ] 5.6 Check in the browser: play/seek/volume, add/edit/delete marker, edit audio, autoplay countdown, audio statistics

## 6. Playlist

- [ ] 6.1 Migrate `playlist/edit/PlaylistEditContainer.tsx`, `playlist/edit/PlaylistAudioItem.tsx`, `playlist/edit/EditPlaylistForm.tsx` and `playlist/edit/AddAudioModal.tsx`
- [ ] 6.2 Migrate `playlist/listen/ListenPlaylistView.tsx` and `playlist/listen/ListenPlaylistAudioItem.tsx`
- [ ] 6.3 Migrate `playlist/statistics/PlaylistStatisticsView.tsx` to `SelectField` (period select via `onSelectionChange`) and remove `Card shadow`
- [ ] 6.4 Check in the browser: edit playlist, reorder/add/remove audio, listen view, playlist statistics period switch

## 7. Settings, profile, sign-in and legal

- [ ] 7.1 Migrate `settings/SettingsPage.tsx`, `settings/SystemSettingsSection.tsx`, `settings/SoftDeletedSection.tsx` and `settings/LegalInformationSection.tsx` (Tabs, Popover, Input, Switch, Modal)
- [ ] 7.2 Migrate `settings/UserListSection.tsx` (Table, Avatar, Dropdown, `useOverlayState`) and `settings/UserModal.tsx` (`TextInputField`, Switch)
- [ ] 7.3 Migrate `settings/RichTextEditor.tsx` and `settings/StatisticsSection.tsx`, and the cards in `settings/statistics/` (`OverviewStatsCards`, `ListenTrendsCard`, `TopAudiosCard`, `InactiveAudiosCard`; the period selects → `SelectField`)
- [ ] 7.4 Migrate `profile/ProfilePage.tsx`, `profile/PasskeySection.tsx` and `profile/PasskeyListItem.tsx`
- [ ] 7.5 Migrate `signin/SignInPage.tsx`, `src/app/signin/verify-request/page.tsx` and `legal/LegalPage.tsx` (Tabs)
- [ ] 7.6 Check in the browser: user management, system settings, soft-deleted restore, legal editor, statistics, passkeys, magic-link and Authentik sign-in

## 8. Verification

- [ ] 8.1 `grep -r "@heroui/" src` shows only `@heroui/react` and `@heroui/styles`; `package.json` has no v2 HeroUI package and no `framer-motion`
- [ ] 8.2 Check accessibility: every form field has a label, every icon-only button has an `aria-label`, and dialogs trap and return focus (keyboard pass through each dialog)
- [ ] 8.3 Check both locales (`en`, `de`) on the main pages for text overflow in the new components
- [ ] 8.4 `make check` and `make test-ci` green; `pnpm build` succeeds

## 9. Documentation and release

- [ ] 9.1 Set the status of `docs/decisions/0002-migrate-to-heroui-v3.md` to "Accepted, implemented" and update it if the implementation deviated
- [ ] 9.2 Add a CHANGELOG entry under `[Unreleased]` (UI on HeroUI v3, removed v2 packages and `framer-motion`, visual changes)
- [ ] 9.3 Open the PR, then close Dependabot PR #28 with a comment pointing to it
