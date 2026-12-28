# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.11.3] - 2026-12-28

### Changed

- **Dependencies**: `next` 16.5.3, `@sentry/nextjs` 11.28.0, `next-intl` 4.17.4, `better-auth` and `@better-auth/passkey` 1.7.31, `@tiptap/*` 3.35.3, `@trpc/*` 11.37.2, `typescript` 7.1.2, `vite` 8.4.5, `@playwright/test` 1.66.1 and further minor/patch updates (Dependabot PRs #56, #57)

## [0.11.2] - 2026-12-21

### Changed

- **Dependencies**: `next` 16.5.1, `@sentry/nextjs` 11.27.0, `next-intl` 4.17.2, `better-auth` and `@better-auth/passkey` 1.7.30, `@tiptap/*` 3.35.2, `@trpc/*` 11.36.15, `@heroui/react` 3.2.9, `wavesurfer.js` 8.1.2, `vite` 8.4.2, `@playwright/test` 1.66.0 and further minor/patch updates (Dependabot PRs #54, #55)

## [0.11.1] - 2026-12-09

### Changed

- **Dependencies**: `@sentry/nextjs` 11.20.0, `recharts` 3.11.3, Docker base image Alpine 3.25 and `actions/setup-node` v7 (Dependabot PRs #49, #50, #51)

## [0.11.0] - 2026-12-05

### Fixed

- **Pages fail without `DEFAULT_LOCALE`**: when `DEFAULT_LOCALE` was not set (e.g. with the shipped `docker-compose.yml`) and a visitor had no language cookie, every page failed with a server error. The default locale now comes from the validated env and falls back to English. An unsupported `DEFAULT_LOCALE` (e.g. `fr`) now stops the app at startup with a clear env error
- **Date ordering after upgrades**: SQL migrations had stored some dates as text (users and accounts moved by the Better Auth migration, the default legal pages), while the app stores numbers. SQLite sorts all numbers before all text, so e.g. users migrated from an older release were listed after newer users. A new migration converts every text date to the same instant in milliseconds; values that are not dates stay untouched
- **Seeking in the audio player**: placing the cursor and playing sections work again, also on Android. Since v0.10.1 (Next.js 16.5.0) the audio file response lost its length, so browsers could not seek. The file endpoint now serves byte ranges (206/416) and streams the file. The service worker answers range requests from its cache, keeps one source (cache or network) per page so seeking does not fail with "data source error" after the first view, and replaces the broken cache entries (`audio-marker-audio-v3`). Users see the update prompt once. Decision record `docs/decisions/0003-audio-byte-ranges-and-sw-cache.md`
- **Upload hint for wrong files**: selecting a non-MP3 file now shows "Please select an MP3 file." (or the extension hint) instead of silently ignoring the file

### Added

- **Sign-in allowlist**: the new `AUTH_EMAIL_ALLOWLIST` env var restricts sign-in to listed email addresses or `*` patterns (e.g. `admin@example.com,*@example.com,tester*@example.com`), for email, Authentik and passkey sign-in and in addition to `MAIL_REGISTRATION_ENABLED`. Unset means everyone is allowed. Magic-link mails to other addresses are not sent; the visitor sees the usual confirmation, and the server logs the blocked attempt without the address. Authentik and passkey sign-ins of other addresses show "access denied", and existing sessions of addresses no longer on the list end. An empty or invalid value stops the app at startup: the server writes an error and exits. This now applies to every invalid env var, also in the Docker standalone server, which used to keep running and answer every request with an error. Admins see the list under Settings → System. Decision record `docs/decisions/0009-sign-in-allowlist.md`
- **E2E tests in CI**: the Playwright suite runs as the "E2E Tests" job; on failure the report is uploaded as an artifact
- **Audio player e2e tests**: Playwright specs for the listen page on desktop Chrome and Android Chrome emulation. They cover play/pause, cursor placement, point markers and section playback, for first and returning visits. They run against a production build with an isolated database and a committed MP3 fixture (`make test-e2e`). They reproduce the current regression where the cursor cannot be placed and sections do not play: all specs pass on `v0.10.0`, while the cursor and section specs fail on `master`. Cause: Next.js 16.5.0 drops the `Content-Length` of the audio file response, so the audio is not seekable. Decision record `docs/decisions/0002-playwright-e2e-tests.md`
- **App e2e tests**: basic Playwright specs for the public pages, dashboard, MP3 upload, playlists, audio editing and stored markers, statistics, profile, admin settings and sign-out. Signed-in sessions are created directly in the database (Auth.js and Better Auth), so the suite also runs on older releases. All 43 specs pass on `v0.10.0`

### Changed

- **BREAKING Authentication on Better Auth**: `next-auth` (Auth.js 5 beta) is replaced by Better Auth with the magic link, generic OAuth (Authentik) and passkey plugins. Sign-in options, the email registration gate, disabled-user blocking and the passkey rules stay the same. The auth tables are migrated on startup; users, Authentik links and passkeys are kept. **Back up the database before upgrading**; every user needs an email address, and all users are signed out once. Env variables and the Authentik redirect URI do not change
- **Passkeys on `@simplewebauthn` 13**: passkey sign-in and registration run through `@better-auth/passkey`, which replaces the custom WebAuthn registration code and supersedes Dependabot PR #20 (GHSA-6hxq-p678-4hr2)
- **UI on HeroUI v3**: all components are migrated from HeroUI v2 to `@heroui/react` 3 with its default theme. The 17 separate `@heroui/*` v2 packages, the HeroUI Tailwind plugin, `HeroUIProvider` and `framer-motion` are removed. The look changes (colors, spacing, buttons, dialogs); the header is a plain semantic header, list pagination and the admin user table use the v3 components, and the rich text toolbar shows the active format and has labels for screen readers. Supersedes Dependabot PR #28
- **Sentry 11**: `@sentry/nextjs` is upgraded from 10.78.0 to 11.19.0 (Dependabot PR #45). `withSentryConfig` is imported from `@sentry/nextjs/config`, and the removed `enableLogs` and `sendDefaultPii` options are dropped. Console logs are still sent, and Sentry collects the same data as before. Decision record `docs/decisions/0005-upgrade-sentry-11.md`
- **zod 4**: `zod` is upgraded from 3.25.76 to 4.6.7 (Dependabot PR #44). The boolean env flags `AUTH_PASSKEY_DISABLED`, `MAIL_REGISTRATION_ENABLED` and `REQUIRE_AUTH_FOR_PUBLIC_CONTENT` now declare their defaults as booleans; their values and defaults do not change. Decision record `docs/decisions/0006-upgrade-zod-4.md`
- **TypeScript 7**: `typescript` is upgraded from 5.9.3 to 7.0.2, the native compiler (Dependabot PR #43). The removed `baseUrl` option is dropped from `tsconfig.json`; the `~/` import alias works as before. Editors need a TypeScript 7 language server (e.g. the TypeScript Native Preview extension in VS Code) to use the project's version. Decision record `docs/decisions/0007-upgrade-typescript-7.md`
- **wavesurfer.js 8**: `wavesurfer.js` is upgraded from 7.12.5 to 8.1.1 (Dependabot PR #33). The audio player uses the new type of the regions plugin; markers, sections and selections work as before. Decision record `docs/decisions/0008-upgrade-wavesurfer-8.md`
- **Dependencies**: Merged Dependabot updates for GitHub Actions and production minor/patch packages; bumped `framer-motion` to 14, `lucide-react` to 1.80, `jsdom` to 31, `happy-dom` to 21, `@simplewebauthn/types` to 12 and the development minor/patch group (Biome 2.6, Tailwind CSS 4.3, Vitest 5.1)
- **tRPC 11.36**: `@trpc/client`, `@trpc/server` and `@trpc/react-query` aligned on the same version to fix unmet peer dependencies
- **Prisma 7**: `prisma` and `@prisma/client` upgraded from 6.19 to 7.10 with the `better-sqlite3` driver adapter. The client is generated into `src/generated/prisma`, the connection URL moved to `prisma.config.ts`, and all clients (app, scripts, e2e) come from one factory. Existing databases keep working without migration: dates are still stored as epoch milliseconds. Dependabot now bumps all Prisma packages together. Supersedes Dependabot PR #29. Decision record `docs/decisions/0004-migrate-to-prisma-7.md`. **Local setups only**: a relative SQLite path in `DATABASE_URL` is now resolved from the working directory instead of `prisma/`
- **Biome**: configuration migrated to the 2.6 schema (`preset` instead of `recommended`); the new Markdown and YAML formatters stay disabled
- **Decision records**: architectural decisions are documented in `docs/decisions/`; the first record covers the move from Auth.js to Better Auth

## [0.10.1] - 2026-12-03

### Added

- **Makefile**: `make setup`, `make test`, `make test-ci`, `make check`, `make lint` and `make typecheck` wrap the pnpm scripts; `make help` lists them

### Changed

- **Node.js 26 LTS**: Docker image, CI workflows and `@types/node` move from Node 20 to Node 26; the Docker image and the `audiowaveform` build stage now use Alpine 3.24
- **Dependabot**: npm, GitHub Actions and Docker update PRs are now assigned to `danielraab`
- **CI audit**: `pnpm audit` in the CI and Docker workflows now fails the pipeline on critical vulnerabilities; the full audit report is still shown without failing the build

### Security

- **Next.js 16.5.0**: Fixes two critical unauthenticated remote code execution vulnerabilities (`use cache` with typed arrays, Image Optimization API with SVG files), a Server Actions denial of service and several cache and information disclosure issues
- **Sentry 10.78.0**: `@sentry/nextjs` fixes a critical middleware bypass via the tunnel route
- **Tiptap 3.35**: `@tiptap/*` packages fix a Markdown attribute parsing ReDoS and pull in `prosemirror-view` with the paste-handling XSS fix
- **Vite 8.4**: Fixes the `launch-editor` file existence check bypass on Windows
- **Transitive dependencies**: pnpm overrides raise `effect` (^3.22.1), `brace-expansion` (^5.0.11), `markdown-it` (^15.0.3), `ws` (^8.23.0), `prosemirror-view` (^1.42.3) and `source-map-js` (^1.2.2) to their patched versions for ReDoS, DoS and XSS fixes

### Fixed

- **Dependabot**: The config had an empty `package-ecosystem` and checked nothing. It now updates npm, GitHub Actions and Docker weekly, with grouped minor/patch PRs and a 7-day cooldown for npm

## [0.10.0] - 2026-10-19

### Added

- **Passkey sign-in**: Users can sign in with passkeys via the sign-in page. Passkeys are enabled when `AUTH_URL` is set (it defines the passkey domain) and can be disabled with `AUTH_PASSKEY_DISABLED=true`. Disabled users cannot sign in with a passkey
- **Translated sign-in page**: The default Auth.js sign-in page is replaced by a custom `/signin` page in English and German with buttons for Authentik, email and passkey, translated error messages and a translated "check your email" page
- **Profile page**: New `/profile` page for all users, reachable via "Profile" in the user menu. Its first section manages passkeys: add (max. 10, only within 5 minutes after signing in with email or Authentik), optional label, vendor name and icon (from a snapshot of the community passkey AAGUID list, refresh with `pnpm run passkey:update-aaguids`), created and last used date, delete
- **Admin passkey revocation**: Admins can revoke all passkeys of a user in the user management dialog without seeing the individual passkeys

### Changed

- **Docker volume**: The Dockerfile declares `/app/data` (SQLite database and uploads) as a volume, so data is persisted in a volume even when no volume is mounted explicitly

### Security

- **Session payload**: The session returned to the browser no longer contains the database session row (including the session token); only whitelisted fields are exposed

### Fixed

- **Test setup with Vitest 5**: The `localStorage` mock is now installed via `vi.stubGlobal`, as Vitest 5's jsdom environment no longer allows assigning `global.localStorage` directly. The Vitest config uses `import.meta.dirname` instead of `__dirname`
- **Lint warnings**: Resolved all Biome lint warnings (non-null assertions, template literals, `node:` import protocol, useless fragment). `isSection` is now a type guard and date keys for listen statistics use a shared, tested `toDateKey` helper

## [0.9.7] - 2026-10-19

### Added

- **Translated sign-in email**: The magic link email sent by the email (Nodemailer) login is now translated to German and English based on the selected language, using the same layout as the previous Auth.js default email
- **Translation test**: New test ensures English and German message files contain the same keys, no empty values and matching placeholders

### Fixed

- **Missing translations**: Replaced remaining hardcoded English texts with German and English translations (legal pages and admin legal settings, cookie banner, browser markers, footer, rich text editor, service worker update prompt, audio/playlist page links, loading states and page metadata). Added missing aria-labels to the legal page settings icon buttons

## [0.9.6] - 2026-10-16

### Changed

- **CI security audit**: `pnpm audit` steps in the CI and Docker workflows are now non-blocking; findings are still reported as annotations but no longer fail the pipeline. The now redundant `bypass_audit` workflow input was removed

### Security

- **Dependency updates**: Bumped `nodemailer` to 9.1.1 and `fast-uri` to 3.1.7

## [0.9.5] - 2026-08-13

### Added

- **Dependabot**: Added `.github/dependabot.yml` for automated npm dependency updates

### Fixed

- **CI workflow**: Workflow now targets the `master` branch, installs pnpm before the pnpm cache resolution of `setup-node` and no longer conflicts with the `packageManager` pnpm version
- **Type check**: Passed the required cache-life profile to `revalidateTag`

### Security

- **Dependency updates**: Bumped `next`, `next-auth`, `next-intl`, `nodemailer`, `uuid`, `postcss`, `vite` and `sharp`
- **Vulnerable transitive dependencies**: Pinned patched versions of `@auth/core`, `brace-expansion`, `linkify-it`, `markdown-it`, `ws`, `uuid`, `esbuild`, `@babel/core` and `@opentelemetry/core` via `pnpm.overrides`

## [0.9.4] - 2026-04-13

### Added

- **Dev container setup**: Added `.devcontainer/devcontainer.json` and `setup.sh` for a reproducible development environment with Node 20, ffmpeg, audiowaveform, and pnpm
- **pnpm package manager**: Switched from npm to pnpm; added `pnpm-lock.yaml` and `.npmrc` with `resolution-min-age=7d` to guard against newly published packages
- **Prefill audio name from file**: When a file is selected, the name field is prefilled with the filename (without extension) if it is empty

### Changed

- **Dev container shell**: Configured zsh as the default shell in the dev container via the `common-utils` feature
- **audiowaveform installation**: Replaced Ubuntu PPA approach with direct `.deb` download from GitHub releases, fixing compatibility with Debian 13 (trixie)
- **Dependency overrides**: Migrated `overrides` field in `package.json` to `pnpm.overrides`
- **Code Quality Tooling**: Switched linting and formatting from ESLint + Prettier to Biome
- **GitHub Actions package manager**: Migrated workflow install, script, and audit steps from npm to pnpm

### Fixed

- **Audio autoplay**: Fixed autoplay not working on playlist navigation by ensuring WaveSurfer initializes only once after peaks data is resolved, preventing the player from re-initializing during playback and consuming the autoplay flag
- **Playlist navigation**: Fixed playlist navigation not working for private playlists when logged in; now uses `getUserPlaylistById` for authenticated users and `getPublicPlaylistById` for public access

## [0.9.3] - 2026-03-30

### Fixed

- **Authentik avatar synchronization**: Updated authentication sign-in flow to sync changed avatar URLs from Authentik into the user record, and ensured the session user image reflects the latest stored value

## [0.9.2] - 2026-03-21

### Fixed

- **Head injection cache invalidation**: Fixed `revalidateTag` not working in production builds by wrapping the call in `after()` from `next/server`, ensuring it runs within the correct Next.js server context after the tRPC response is sent

## [0.9.1] - 2026-03-21

### Added

- **Custom Head HTML Injection**: Added admin setting to insert custom HTML (e.g. analytics scripts) into the `<head>` element of every page, stored in the database and served with a server-side cache
- **SystemSetting model**: Added a generic key/value `SystemSetting` database table to persist system-level configuration

### Changed

- **System Settings tab**: Enabled the previously disabled "System" tab in the admin settings page, replacing the "General" tab
- **Translation structure**: Moved authentication settings translations into an `authSettings` sub-namespace within `GeneralSettings`

## [0.9.0] - 2026-02-23

### Added

- **Audio Processing Scripts**: Added scripts for generating waveform peaks and re-encoding audio files
- **Peak Generation Tooling**: Added `audiowaveform`-based peak generation workflow and development installation script
- **Service Worker Peak Caching**: Added dedicated caching strategy for peaks data in the service worker

### Changed

- **Service Worker Caching**: Updated service worker behavior to cache assets only in production mode and bumped audio cache name to version 2
- **Audio Player Refactoring**: Extracted logic from the audio player component for improved maintainability
- **Docker Tooling**: Updated Docker setup for audio processing tools and container script execution
- **Code Quality Tooling**: Switched to ESLint CLI and removed obsolete audio storage migration script

### Fixed

- **Audio Playback Backend**: Switched audio backend from WebAudio to MediaElement in audio player for improved playback behavior
- **Time Formatting**: Enhanced time formatting with locale support
- **Docker Peak Generation**: Fixed peak generation and script execution issues in Docker containers

### Security

- **Dependency Hardening**: Added package overrides for vulnerable `minimatch` and `ajv` transitive dependencies

## [0.8.0] - 2026-02-11

### Added

- **Audio Statistics Multi-Chart**: Added audio statistics and multi-chart component for enhanced playlist statistics visualization

### Fixed

- **Audio Player Cleanup**: Ensured playback stops before cleanup in AudioPlayer component to prevent audio issues
- **Audio Links**: Removed target="\_blank" from audio play links in PlaylistAudioItem and ListenPlaylistAudioItem components

## [0.7.0] - 2026-02-09

### Added

- **Wake Lock**: Implemented wake lock functionality to prevent device from sleeping during audio playback for enhanced user experience
- **Listen Trends**: Added listen trends and statistics components with comprehensive localization support

## [0.6.2] - 2026-02-08

### Fixed

- **Playback Rate**: Enhanced playback rate adjustment to maintain playback position when changing speed

## [0.6.1] - 2026-02-08

### Added

- **Playlist Statistics**: Added detailed playlist statistics feature showing listen data per audio with UI components
- **Database Seeding Script**: Added seed script for development and testing with usage instructions in README

### Changed

- **Tabs Component**: Enhanced Tabs component with custom class names for improved styling
- **Listen Data Normalization**: Normalized listenedAt column format in migration and added inactive audios count logging

## [0.6.0] - 2026-02-07

### Added

- **Audio & Playlist Search**: Implemented search functionality with pagination for audios and playlists
- **Description Fields**: Added description field to audios and playlists
- **Audio Statistics**: Added listen tracking and statistics for audio files
- **Statistics Dashboard**: Added statistics section to settings page with overall statistics and unused audios overview
- **Inactive Audios Detection**: Implemented inactive audios feature with configurable time range selection

### Fixed

- **Linting**: Fixed various linting errors

## [0.5.0] - 2026-02-05

### Added

- **Editable Markers**: Markers and sections can now be edited directly in the waveform
  - Click the pencil icon to enable drag/resize mode for a marker
  - Click the check icon to save changes
  - Sections can be resized; point markers can be repositioned
  - Changes are saved to database (stored markers) or localStorage (browser markers)

### Fixed

- **Browser Markers Persistence**: Fixed issue where browser markers were cleared on page load instead of being restored from localStorage

## [0.4.14] - 2026-02-04

### Changed

- **Audio Player**: Switched to WebAudio backend for more accurate timing synchronization
  - Fixes Firefox audio/visual sync issues by using AudioContext.currentTime
  - Provides sample-accurate timing instead of relying on the media element

### Security

- Updated dependencies: Next.js 15.5.12, wavesurfer.js 7.12.1

## [0.4.13] - 2026-02-04

### Changed

- **Sentry Configuration**: Updated Sentry configuration to use environment variables for improved Docker workflow
- **Mobile View**: Improved mobile view experience
- **CI/CD Pipeline**: Updated pipeline configuration and environment variables

### Fixed

- **Environment Variables**: Fixed issues with environment variable naming
- **Pipeline Issues**: Resolved multiple pipeline configuration issues

## [0.4.11] - 2026-02-02

### Added

- **navigation for playlists**: a new navigation for playlist is added to the audio listen page

### Fixed

- **unnecessary Player rerenderign**: no rerendering of player when marker added

## [0.4.10] - 2026-02-01

### Changed

- **Section Marker**: remove EndTime Input when adding section, only defined via player now

### Fixed

- **Caching audio files**: Audio file caching with new route works again
- **Play on marker click**: The auto play when clicking on a marker works now also for non sections again

## [0.4.7] - 2026-02-01

### Added

- **Upload Progress Bar**: File uploads now display a progress bar showing upload status

### Fixed

- **Docker Upload Issues**: Fixed file upload problems when using Docker by routing files through Next.js webserver
- **Hydration Errors**: Resolved React hydration errors for improved stability
- **File Loading**: Added error message when audio files cannot be loaded

### Changed

- **Sentry Logging**: Enhanced console logging for better error tracking

## [0.4.4] - 2025-12-04

### Fixed

- **TypeScript Build Error**: Fixed type incompatibility between `@auth/core` types from `next-auth` and `@auth/prisma-adapter`
  - Updated module augmentation to use correct `next-auth/adapters` module path
  - Added type cast for PrismaAdapter to resolve duplicate type definitions

### Security

- Necessary dependency updates

## [0.4.3] - 2025-11-20

### Changed

- **Audio Player Refactoring**: Reworked audio player component to improve code organization
  - Combined useEffect logic for better maintainability
  - Audio player now receives AudioMarker type instead of timestamp for improved type safety

### Fixed

- **Section Loop Behavior**: Fixed automatic looping for section markers
  - Clear active region when interacting with the waveform
  - Improved section marker interaction and playback behavior
- Marker list on listen page is now wrapped in a useMemo (decrease rerendering)

## [0.4.2] - 2025-11-17

### Added

- **Section Markers**: Create markers with both start and end times to define audio sections
  - Visual distinction: sections display with transparent regions, point markers with solid colors
  - Drag to select regions in waveform to automatically set section boundaries
  - Automatic looping: sections loop continuously when clicked
- **Browser Markers**: Listen-only users can create markers stored locally in their browser
  - Compatible with both point markers and sections
  - Persistent across browser sessions via localStorage
- **Region Selection**: Interactive waveform region selection for precise section creation
  - Drag on waveform to create selection regions
  - Auto-populate section start/end times from selected regions

## [0.4.1] - 2025-11-07

### Changed

- **Database Schema Improvements**: Enhanced listen record tracking system
  - Added unique `id` field as primary key to `AudioListenRecord` and `PlaylistListenRecord` tables
  - Migrated from composite primary key `(audioId, listenedAt)` to single `id` primary key
  - Improved data migration logic with better NULL handling and fallback dates
  - Enhanced robustness of historical listen record generation

### Fixed

- Fixed potential database migration issues with NULL datetime values in listen records
- Improved data consistency during listen counter to record migration process

## [0.4.0] - 2025-10-28

### Added

- **Legal Compliance Pages**: Comprehensive legal documentation for GDPR, CCPA, and copyright compliance
  - legal page (`/legal`) can be managed within the admin section.
  - defaults for imprint, GDPR, Terms of Service with user responsibilities and copyright compliance
- **Cookie Consent Banner**: GDPR-compliant cookie consent component
  - "Essential Only" option info
  - Consent stored in localStorage
  - Link to Privacy Policy for more information
- **Footer Legal Links**: Added Privacy Policy and Terms of Service links to application footer
- **Rich Text Editor**: New RichTextEditor component using Tiptap for enhanced text editing capabilities
  - Support for formatting (bold, italic, underline)
  - Link insertion and editing
  - Text alignment options
  - Clean and intuitive interface

### Changed

- **Listen Statistics**: Migrated from counter-based tracking to record-based system
  - Removed `listenCounter` and `lastListenAt` fields from Audio and Playlist models
  - Implemented `ListenRecord` table for detailed tracking of each listen event
  - Improved data accuracy and enables future analytics features

### Fixed

### Security

## [0.3.0] - 2025-10-27

### Added

- **Internationalization (i18n) support**: Full internationalization implementation
  - Multi-language support with next-intl
  - English and German translations
  - Language detection and selection
  - Translated UI components throughout the application
- **Volume control for audio player**: Added volume slider
  - Adjustable volume control in the audio player UI
  - Persistent volume settings across sessions
- **Access control for public content**: New environment variable for restricting public audio/playlist access
  - `NEXT_PUBLIC_REQUIRE_LOGIN_FOR_PUBLIC_CONTENT` flag to require authentication for viewing public content
  - Enhanced privacy controls for shared content

### Changed

- Updated README with screenshots and improved documentation
- Adjusted initial zoom level for better default viewing experience
- Reorganized component file structure for better maintainability

## [0.2.5] - 2025-10-12

### Added

- Sentry error capture for tRPC now includes user context (id, email, username) and limited request metadata for better debugging while avoiding raw input/PII.

### Changed

- Renamed Sentry tunnel endpoint from `/api/tunnel` to `/api/sentryTunnel` and updated all references in client instrumentation and Next.js config.

## [0.2.4] - 2025-01-07

### Added

- **Listen statistics for audios and playlists**
  - Listen counter and last listened date are now tracked for each audio and playlist
  - Display listen count and last listened date in audio and playlist lists
  - Listen count increments only once per 2 hours per browser/tab
  - API and database support for listen statistics
  - UI updates to show listen stats
- **Spacebar keyboard shortcut for audio player**
  - Press spacebar to toggle play/pause in the audio player
  - Smart filtering prevents interference with text input fields
  - Prevents page scrolling when spacebar is pressed in audio player context
- **Admin permanent delete functionality**
  - Enhanced `permanentlyDeleteAudio` to also delete physical audio files from the file system
  - Added error handling to ensure database cleanup occurs even if file deletion fails
  - Prevents orphaned files when permanently deleting audio records

## [0.2.3] - 2025-10-06

### Added

- **User management**: Admin functionality for managing users
  - View and manage all registered users
  - Enable/disable user accounts
  - Grant/revoke admin privileges
  - User list with status indicators
  - Settings page with user management section
- **Footer component**: Added site-wide footer to all pages
  - Displays author name "draab" with copyright year
  - Shows current git commit hash for version tracking
  - Includes cookie information notice
  - Responsive design with dark mode support
  - Automatic git hash injection at build time via Next.js config
  - Docker build support via GIT_VERSION_LABEL build argument
  - GitHub Actions workflows updated to pass git hash during builds

## [0.2.2] - 2025-10-02

### Changed

- double click on speed icon or text resets the playback rate to 1 (on audio player)

### Fixed

- overview does not overflow on mobile anymore

## [0.2.1] - 2025-10-02

### Added

- **PWA functionality**: install Audio Marker as Progressive Web App
  - cache audio and static files
- add speed slider for audio player

## [0.2.0] - 2025-10-02

### Added

- **Playlist functionality**: Complete playlist system implementation
  - Create, edit, and manage playlists
  - Add/remove audio files to/from playlists
  - Playlist-specific UI components and forms
  - Database schema for playlist relationships
- **Email magic link authentication**: Alternative authentication method using Nodemailer
  - SMTP configuration support
  - Magic link email delivery
  - Optional authentication providers based on environment variables

### Changed

- Reorganized environment variables in `.env.example` with logical grouping
- Updated authentication configuration to support multiple providers conditionally
- Enhanced audio management with playlist integration

### Fixed

- GitHub Actions workflow for tag-based builds
- Documentation improvements for nginx upload configuration
- Added troubleshooting hints for nginx-related issues

### Security

## [0.1.1] - 2025-09-25

### Fixed

- Try to fix github action

## [0.1.0] - 2025-09-25

### Added

- Initial release of the audio marker application
- Audio upload and editing features
- Core audio playback functionality
- Marker creation and management
- User authentication (Authentik & magic link)
- Database schema and migrations
- Docker containerization
- API endpoints for audio and marker operations
