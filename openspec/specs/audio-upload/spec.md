# audio-upload Specification

## Purpose

Uploading audio files, including validation feedback shown in the upload form.

## Requirements

### Requirement: Upload validation feedback
The upload form SHALL show an error hint when the selected file is not an MP3, and SHALL not keep the file.

#### Scenario: Wrong file type
- **WHEN** the user selects a file whose type is not `audio/mpeg`
- **THEN** the form shows "Please select an MP3 file." as an error and no file is selected

#### Scenario: Wrong file extension
- **WHEN** the user selects an `audio/mpeg` file without `.mp3` extension
- **THEN** the form shows "Please select a file with .mp3 extension." as an error

#### Scenario: Valid file clears the hint
- **WHEN** the user then selects a valid MP3
- **THEN** the hint disappears and the file is shown as selected
