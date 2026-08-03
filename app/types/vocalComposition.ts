export type VocalPartRole = "lead" | "harmony-high" | "harmony-low" | "background";

export interface VocalNoteEvent {
  id: string;
  section: string;
  role: VocalPartRole;
  lyric: string;
  midiNote: number;
  noteName: string;
  startBeat: number;
  durationBeats: number;
  velocity: number;
}

export interface VocalPart {
  id: string;
  name: string;
  role: VocalPartRole;
  notes: VocalNoteEvent[];
}

export interface VocalComposition {
  title: string;
  key: string;
  tempo: number;
  timeSignature: "4/4";
  totalBeats: number;
  parts: VocalPart[];
  guideAudioDataUrl: string;
  guideMimeType: "audio/wav";
}
