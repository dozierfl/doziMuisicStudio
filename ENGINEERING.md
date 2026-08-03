# Dozi Engineering Standard

Every coding sprint follows the same delivery cycle.

## Before implementation

1. Write an engineering brief with an objective, success criteria, and explicit
   out-of-scope work.
2. Review the existing architecture, tests, persisted data, and public
   interfaces before designing changes.
3. Define compatibility requirements and migration behavior.

## During implementation

1. Prefer small, independently testable modules and shared domain helpers.
2. Preserve user data and existing interfaces unless a planned migration says
   otherwise.
3. Avoid duplicated logic and unrelated feature work.
4. Add automated coverage for new behavior and compatibility boundaries.

## Sprint completion

1. Run `npm run verify`.
2. Review the final diff for regressions, duplication, and accidental files.
3. Update `CHANGELOG.md`.
4. Create a Git checkpoint only after verification succeeds.

## Sprint 8.0 engineering brief

**Objective:** Refactor the project architecture to support versioned creative
assets while preserving all existing functionality.

**Success criteria:**

- Existing projects migrate automatically.
- All current features continue to work.
- No UI regressions.
- `npm run verify` passes.
- No duplicated logic.
- No breaking API changes.

**Out of scope:** Lyrics, chord, and audio generation; voice cloning; and other
new creative capabilities planned for later sprints.

## Sprint 8.1 engineering brief

**Objective:** Add a complete Lyrics Studio workflow backed by the versioned
`project.lyrics` asset introduced in Sprint 8.0.

**Success criteria:**

- Lyrics are generated from the active concept.
- Concepts and lyrics retain independent version histories.
- Generated lyrics autosave and restore with the project.
- Existing concept generation and refinement behavior remains compatible.
- Prompt construction and Lyrics Studio behavior are independently testable.
- `npm run verify` passes with no dashboard or workspace regressions.

**Out of scope:** Manual lyric editing, targeted lyric refinement, chords,
arrangement, audio generation, voice cloning, mixing, mastering, and video.

## Sprint 9 engineering brief

**Objective:** Make Dozi a music composition platform by generating
professional, versioned harmony from the active concept and lyrics.

**Success criteria:**

- Existing projects transparently gain an empty chord asset.
- Users can generate Beginner, Intermediate, or Advanced harmony.
- Harmony can follow the concept or target a supported genre direction.
- Results include a key, section progressions, Roman numeral analysis, and an
  explanation of why the harmony works.
- Concepts, lyrics, and chords retain independent version histories.
- Chord versions autosave and restore with the project.
- Existing concept and lyrics API behavior remains backward compatible.
- `npm run verify` passes with no dashboard or workspace regressions.

**Out of scope:** Playback, looping, transposition, metronome, MIDI and audio
rendering, arrangement, voice cloning, mixing, mastering, and video.

## Sprint 10 engineering brief

**Objective:** Make Dozi think like a record producer by transforming the
active concept, lyrics, and harmony into a versioned production blueprint.

**Success criteria:**

- Existing projects transparently gain an empty arrangement asset.
- Users can generate arrangements only after concept, lyrics, and chords exist.
- Every blueprint covers section bars, timing, energy, instrumentation, and
  performance direction.
- Results include an energy curve, instrument palette, producer reasoning, Mix
  Prep notes, and production scores.
- Production-direction choices and refinement presets create independent
  arrangement versions that autosave and restore.
- Existing concept, lyrics, and chord behavior remains backward compatible.
- `npm run verify` passes with no dashboard or workspace regressions.

**Out of scope:** MIDI, audio or stem rendering; session-player execution;
voice generation; mixing; mastering; and video.

## Sprint 11 engineering brief

**Objective:** Transform completed lyrics and arrangements into configurable,
versioned vocal performances behind a provider-neutral voice architecture.

**Success criteria:**

- Existing projects transparently gain an empty voice asset.
- `VoiceProviderManager` routes a common `generateVocals`, `listVoices`,
  `previewVoice`, and `getGenerationStatus` contract without UI vendor coupling.
- Kits.AI is the first production adapter and uses its supported guide-vocal
  conversion workflow when `KITS_API_KEY` is configured.
- Users can select normalized voice profiles and direct nine performance traits.
- Full-song and independent section generation create restorable vocal versions.
- A provider-independent Vocal Composition Engine aligns lyric syllables to
  pitches and timing, then creates lead, high/low harmony, and background parts.
- Vocal compositions include a playable polyphonic guide for score review.
- Generated audio supports playback, seeking, volume, looping, WAV export, and
  metadata export.
- Version takes can be restored, renamed, deleted, and favorited.
- A production provider can be added without changing Voice Studio UI code.
- `npm run verify` passes with no earlier-studio regressions.

**Out of scope:** A DAW, instrumental generation, mixing, mastering, reference
singer matching, harmony stacks, double-tracking, ad-libs, and backing vocals.

**Production integration gate:** The local demo provider validates the complete
workflow but does not represent an AI singer. Sprint 11 remains in progress
until a licensed production provider and MP3-capable export path are configured.
