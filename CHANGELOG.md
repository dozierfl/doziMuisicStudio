# Changelog

## Sprint 11 — Voice Studio (In Progress)

- Added a provider-neutral Voice Studio with versioned vocal takes, performance
  controls, preview, and export workflows.
- Added `VoiceProviderManager`, a local demo provider, and the first production
  adapter for Kits.AI guide-vocal conversion.
- Added a Vocal Composition Engine that aligns lyric syllables to pitch and
  timing and generates lead, high-harmony, low-harmony, and background parts.
- Added a polyphonic WAV guide renderer for reviewing the generated vocal score.
- Added provider, composition, migration, component, and browser coverage.


## Sprint 10 — Arrangement Studio

- Added a versioned `project.arrangement` asset with transparent Sprint 9
  migration.
- Added Arrangement Studio as the fourth project workspace.
- Added genre-aware production directions and arrangement refinement presets.
- Added section plans, estimated timing, instrument palettes, producer notes,
  Mix Prep guidance, and production scores.
- Added an energy-curve visualization derived from structured generation output.
- Extended the generation API while preserving concept, lyrics, and chord
  request compatibility.
- Added migration, prompt, component, and browser regression coverage.
- Verified the sprint with `npm run verify`.

## Sprint 9 — Chord & Harmony Studio

- Added a versioned `project.chords` creative asset with transparent migration
  for Sprint 8 and earlier projects.
- Added Chord & Harmony Studio as the third project workspace.
- Added Beginner, Intermediate, and Advanced harmony complexity levels.
- Added concept-aware, Commercial Pop, Country, R&B, Gospel, Neo-Soul, and
  Acoustic Ballad harmonic directions.
- Added structured keys, section progressions, Roman numeral analysis, and
  educational explanations of harmonic tension and resolution.
- Added independent chord version labels, selection, autosave, and restoration.
- Extended the existing generation API without breaking concept or lyrics
  requests.
- Added migration, prompt, parser, component, and browser regression coverage.
- Added the Dozi release roadmap and recorded Chord & Harmony Studio as the
  planned v0.6 product milestone.
- Verified the sprint with `npm run verify`.

## Sprint 8.1 — Lyrics Studio

- Added Concept Studio and Lyrics Studio workspace navigation with independent
  version counts.
- Added AI lyric generation based on the active song concept while preserving
  the existing concept-generation API contract.
- Added reusable prompt construction for concept generation, concept
  refinement, and structured lyric generation.
- Added complete lyric sections, lyric version history, version selection, and
  autosave restoration.
- Strengthened generated-response validation to require exact section headings
  while supporting standalone and inline heading formats.
- Expanded the song parser with lyric section headings.
- Added unit, component, and Playwright coverage for Lyrics Studio.
- Verified the sprint with `npm run verify`.

## Sprint 8.0 — The Great Refactor

- Replaced concept-specific project fields with reusable, versioned `concept`
  and `lyrics` creative assets.
- Added shared helpers for empty assets, current-version content, and version ID
  allocation.
- Added transparent, in-place migration for both legacy multi-project storage
  and the original single-project storage format.
- Preserved legacy current content even when it was missing from version
  history.
- Updated the dashboard, workspace, and version history to use the new concept
  model without visual or API changes.
- Expanded storage tests to cover all supported migration paths.
- Verified the sprint with `npm run verify`.
