# Dozi Release Roadmap

Releases describe the product capabilities delivered to users. Engineering
sprints and their implementation briefs are tracked separately in
`ENGINEERING.md`.

| Release | Product milestone | Status |
| --- | --- | --- |
| v0.4 | Multi-project Workspace | Complete |
| v0.5 | Lyrics Studio | Complete |
| v0.6 | Chord & Harmony Studio | Sprint complete |
| v0.7 | Arrangement Studio | Sprint complete |
| v0.8 | Voice Studio | In progress |
| v0.9 | Instrument Generation Studio | Planned |
| v1.0 | Public Launch | Planned |

## v0.6 — Chord & Harmony Studio

- Generate harmony from the active concept and lyrics.
- Choose Beginner, Intermediate, or Advanced complexity.
- Follow the song concept or target a supported genre direction.
- Review section progressions, Roman numeral analysis, and harmonic reasoning.
- Preserve and compare independent chord versions.

Interactive playback, looping, transposition, and metronome tools are deferred
to a future interactive-music milestone.

## v0.7 — Arrangement Studio

- Turn the active concept, lyrics, and chords into a production blueprint.
- Plan section bars, timing, energy, instrumentation, and performance direction.
- Visualize the energy curve and review production scores.
- Generate AI producer reasoning, instrument palettes, and Mix Prep notes.
- Refine and compare independent arrangement versions.

MIDI, audio and stem rendering, session-player execution, vocals, mixing, and
mastering are deferred to later production milestones.

## v0.8 — Voice Studio

- Select normalized voice profiles through a provider-neutral library.
- Direct expression, emotion, aggression, breathiness, pitch, vibrato, timing,
  dynamics, and pronunciation.
- Generate full-song or section vocal takes through a provider abstraction.
- Compose lyric-aligned lead, harmony, and background-vocal scores with explicit
  MIDI pitch, beat timing, duration, velocity, and a playable guide render.
- Preview, compare, restore, rename, favorite, and delete vocal versions.
- Export WAV audio and generation metadata.

A Voice Provider Manager keeps the workspace vendor-neutral. Kits.AI is the
first production adapter and accepts a guide vocal for asynchronous voice
conversion when `KITS_API_KEY` is configured; a local demo provider supports
development without paid credits.
