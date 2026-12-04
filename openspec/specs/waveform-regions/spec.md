# waveform-regions Specification

## Purpose

Showing and editing markers and sections as regions on the audio waveform.

## Requirements

### Requirement: Markers and sections shown as regions
The audio player SHALL show every marker as a region in the waveform at its timestamp, and every section as a region from its start to its end timestamp, with the marker label and color. Regions SHALL follow changes to the marker list without re-creating the player.

#### Scenario: Marker added
- **WHEN** a marker is added while the player is ready
- **THEN** a region with the marker label appears at its timestamp without reloading the waveform

#### Scenario: Marker removed
- **WHEN** a marker is deleted
- **THEN** its region is removed from the waveform

### Requirement: Editing regions by drag
Only the marker being edited SHALL be draggable, and only a section being edited SHALL be resizable. A drag or resize SHALL report the new start (and end for sections) to the marker editor.

#### Scenario: Drag the edited section
- **WHEN** the user drags or resizes the region of the section being edited
- **THEN** the section's new timestamps are passed to the editor

### Requirement: Selection by drag
Dragging over the waveform SHALL create one selection region; a new selection SHALL replace the previous one and report its start and end.

#### Scenario: New selection replaces old one
- **WHEN** the user drags a second selection
- **THEN** the first selection is removed and the new start and end are reported

### Requirement: Section playback
Playing a section (double click on its region or play from the marker list) SHALL play from its start and loop at its end while playback runs.

#### Scenario: Play a section
- **WHEN** the user plays a section from the marker list
- **THEN** playback starts at the section start and returns to it at the section end
