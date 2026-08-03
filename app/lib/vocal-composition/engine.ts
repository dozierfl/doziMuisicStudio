import type { VocalComposition, VocalNoteEvent, VocalPart, VocalPartRole } from "../../types/vocalComposition";

const SECTION_NAMES = ["Verse 1", "Pre-Chorus", "Chorus", "Verse 2", "Bridge", "Final Chorus", "Outro"];
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const ROOTS: Record<string, number> = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };

export interface VocalCompositionInput { title?: string; lyrics: string; chords: string; arrangement: string; }

function sectionsFromLyrics(lyrics: string) {
  const sections: Array<{ name: string; lines: string[] }> = [];
  let current: { name: string; lines: string[] } | null = null;
  for (const sourceLine of lyrics.split(/\r?\n/)) {
    const line = sourceLine.trim().replace(/:$/, "");
    const heading = SECTION_NAMES.find((name) => name.toLowerCase() === line.toLowerCase());
    if (heading) { current = { name: heading, lines: [] }; sections.push(current); continue; }
    if (line && current) current.lines.push(line);
  }
  return sections;
}

export function splitSyllables(word: string) {
  const clean = word.toLowerCase().replace(/[^a-z']/g, "");
  if (!clean) return [];
  const groups = clean.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?=[^aeiouy]|$))?/g);
  return groups?.map((group) => group.replace(/^'|'$/g, "")).filter(Boolean) ?? [clean];
}

function noteName(midi: number) { return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`; }

function parseKey(chords: string) {
  const match = chords.match(/(?:^|\n)Key\s*(?:\n|:)\s*([A-G](?:#|b)?)(?:\s+(Major|Minor))?/i);
  const root = match?.[1] ?? "C"; const mode = match?.[2]?.toLowerCase() === "minor" ? "minor" : "major";
  return { label: `${root} ${mode === "minor" ? "Minor" : "Major"}`, root: ROOTS[root] ?? 0, mode };
}

function parseTempo(arrangement: string) {
  const match = arrangement.match(/(?:tempo|bpm)\D{0,8}(\d{2,3})/i);
  return Math.max(50, Math.min(180, Number(match?.[1] ?? 88)));
}

function makeNote(role: VocalPartRole, section: string, lyric: string, midiNote: number, startBeat: number, durationBeats: number, index: number): VocalNoteEvent {
  return { id: `${role}-${index}`, section, role, lyric, midiNote, noteName: noteName(midiNote), startBeat, durationBeats, velocity: role === "lead" ? 96 : 72 };
}

function renderGuide(parts: VocalPart[], tempo: number, totalBeats: number) {
  const sampleRate = 16_000; const secondsPerBeat = 60 / tempo; const duration = Math.max(1, totalBeats * secondsPerBeat + 0.5);
  const samples = new Float32Array(Math.ceil(duration * sampleRate));
  const gains: Record<VocalPartRole, number> = { lead: 0.22, "harmony-high": 0.08, "harmony-low": 0.08, background: 0.06 };
  for (const part of parts) for (const note of part.notes) {
    const start = Math.floor(note.startBeat * secondsPerBeat * sampleRate); const length = Math.floor(note.durationBeats * secondsPerBeat * sampleRate);
    const frequency = 440 * 2 ** ((note.midiNote - 69) / 12);
    for (let index = 0; index < length && start + index < samples.length; index += 1) {
      const time = index / sampleRate; const edge = Math.min(1, index / 160) * Math.min(1, (length - index) / 240);
      samples[start + index] += Math.sin(2 * Math.PI * frequency * time) * gains[note.role] * edge;
    }
  }
  const buffer = Buffer.alloc(44 + samples.length * 2); buffer.write("RIFF", 0); buffer.writeUInt32LE(36 + samples.length * 2, 4); buffer.write("WAVEfmt ", 8); buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22); buffer.writeUInt32LE(sampleRate, 24); buffer.writeUInt32LE(sampleRate * 2, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34); buffer.write("data", 36); buffer.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((sample, index) => buffer.writeInt16LE(Math.max(-1, Math.min(1, sample)) * 32767, 44 + index * 2));
  return `data:audio/wav;base64,${buffer.toString("base64")}`;
}

export function composeVocals({ title = "Vocal Composition", lyrics, chords, arrangement }: VocalCompositionInput): VocalComposition {
  const key = parseKey(chords); const tempo = parseTempo(arrangement); const scale = key.mode === "minor" ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const rootMidi = 60 + key.root; const lead: VocalNoteEvent[] = []; let beat = 0; let noteIndex = 0;
  for (const section of sectionsFromLyrics(lyrics)) {
    const isChorus = section.name.includes("Chorus"); if (beat % 4) beat += 4 - (beat % 4);
    for (const line of section.lines) {
      const syllables = line.split(/\s+/).flatMap(splitSyllables); const duration = syllables.length > 10 ? 0.5 : 1;
      syllables.forEach((syllable, index) => {
        const contour = isChorus ? [4, 5, 6, 4, 2, 4, 5, 3] : [0, 2, 1, 3, 2, 1, 0, 2];
        const degree = contour[index % contour.length]; const octave = Math.floor(degree / 7) * 12;
        lead.push(makeNote("lead", section.name, syllable, rootMidi + scale[degree % 7] + octave + (isChorus ? 5 : 0), beat, duration * (index === syllables.length - 1 ? 1.5 : 1), noteIndex++)); beat += duration;
      });
      beat = Math.ceil(beat + 0.5);
    }
    beat += 2;
  }
  const chorusNotes = lead.filter((note) => note.section.includes("Chorus"));
  const high = chorusNotes.map((note, index) => makeNote("harmony-high", note.section, note.lyric, note.midiNote + (index % 3 === 0 ? 3 : 4), note.startBeat, note.durationBeats, index));
  const low = chorusNotes.map((note, index) => makeNote("harmony-low", note.section, note.lyric, note.midiNote - (index % 2 ? 3 : 4), note.startBeat, note.durationBeats, index));
  const background = chorusNotes.filter((_, index) => index % 6 === 0).map((note, index) => makeNote("background", note.section, "ooh", rootMidi + 7, note.startBeat, Math.min(4, note.durationBeats + 2), index));
  const parts: VocalPart[] = [{ id: "lead", name: "Lead Vocal", role: "lead", notes: lead }, { id: "harmony-high", name: "High Harmony", role: "harmony-high", notes: high }, { id: "harmony-low", name: "Low Harmony", role: "harmony-low", notes: low }, { id: "background", name: "Background Vocals", role: "background", notes: background }];
  return { title, key: key.label, tempo, timeSignature: "4/4", totalBeats: beat, parts, guideAudioDataUrl: renderGuide(parts, tempo, beat), guideMimeType: "audio/wav" };
}
