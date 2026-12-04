# app-e2e Specification

## Purpose

Browser-level end-to-end coverage of the app: signed-in sessions, public pages, owner functions and admin access.

## Requirements

### Requirement: Signed-in sessions without a sign-in flow
The e2e harness SHALL provide a signed-in browser state for an owner, an admin and a separate sign-out user. It SHALL create the session directly in the database, for both the Auth.js and the Better Auth session schema.

#### Scenario: Owner session on a Better Auth version
- **WHEN** the suite runs against a version whose `Session` model has a `token` field
- **THEN** the owner storage state holds a `better-auth.session_token` cookie that the app accepts as signed in

#### Scenario: Owner session on an Auth.js version
- **WHEN** the suite runs against a version whose `Session` model has a `sessionToken` field
- **THEN** the owner storage state holds an `authjs.session-token` cookie that the app accepts as signed in

### Requirement: Public pages verified
The e2e suite SHALL verify the pages available without signing in.

#### Scenario: Landing, sign-in and legal pages
- **WHEN** a signed-out visitor opens `/`, `/signin` and `/legal`
- **THEN** the landing page shows the feature overview, the sign-in page shows its title and the legal page shows its empty state

#### Scenario: Private audio is hidden
- **WHEN** a signed-out visitor opens the listen page of a private audio
- **THEN** the response is 404 and the audio name is not shown

#### Scenario: Public playlist
- **WHEN** a signed-out visitor opens a public playlist
- **THEN** its public audios and the "Play All" action are shown

#### Scenario: Browser markers persist
- **WHEN** a visitor adds a browser marker on a listen page and reloads
- **THEN** the marker is still listed

### Requirement: Owner functions verified
The e2e suite SHALL verify the main functions of a signed-in owner.

#### Scenario: Dashboard
- **WHEN** the owner opens `/`
- **THEN** their audios and playlists are listed

#### Scenario: Upload
- **WHEN** the owner uploads an MP3 with a name
- **THEN** the upload succeeds and the audio appears in the list

#### Scenario: Non-MP3 file
- **WHEN** the owner selects a non-MP3 file for upload
- **THEN** the file is not taken over

#### Scenario: Create a playlist
- **WHEN** the owner creates a playlist with a name
- **THEN** it appears in the playlist list

#### Scenario: Edit an audio
- **WHEN** the owner renames an audio and saves
- **THEN** the new name is kept after a reload

#### Scenario: Stored markers
- **WHEN** the owner adds a stored marker on the edit page, reloads and deletes it
- **THEN** the marker is listed after the reload and gone after deleting

#### Scenario: Add an audio to a playlist
- **WHEN** the owner adds an audio to an empty playlist via "Add Audio"
- **THEN** the playlist lists one audio

#### Scenario: Private audio, statistics and profile
- **WHEN** the owner opens their private audio, the statistics of an audio and the profile page
- **THEN** each page renders its content, with the private-visibility banner on the private audio

#### Scenario: Sign out
- **WHEN** a signed-in user signs out from the user menu
- **THEN** the public landing page is shown instead of the dashboard

### Requirement: Admin access verified
The e2e suite SHALL verify that admin settings are limited to admins.

#### Scenario: Regular user
- **WHEN** a non-admin opens `/settings`
- **THEN** they are redirected to `/`

#### Scenario: Admin
- **WHEN** an admin opens `/settings` and selects the Users tab
- **THEN** the registered users, including the owner's email, are listed
